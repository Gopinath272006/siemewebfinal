import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteAccount,
  loginUser,
  requestPasswordReset,
  resetPasswordWithToken,
  signupUser,
  verifyEmailToken,
} from "../../server/auth/service.js";
import { sendEmailWithRetry } from "../../server/email/mailer.js";
import { sendSmtpMailWithRetry, setMailTransportForTest } from "../../server/email/smtp.js";
import { db } from "../../server/lib/db.js";
import { hashToken, resetRateLimitsForTest, verifyCsrfOrigin, verifyTurnstileToken, checkRateLimit } from "../../server/lib/security.js";

describe("Production fail-loudly guards, Auth, CSRF, and Email Queue", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    db._resetMemoryStoreForTest();
    resetRateLimitsForTest();
    setMailTransportForTest(null);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("fails loudly in production if DB, SMTP, Turnstile, or shared rate limit are unconfigured", async () => {
    process.env.NODE_ENV = "production";
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SMTP_HOST;
    delete process.env.TURNSTILE_SECRET;
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;

    await expect(
      db.insertLead({ leadType: "contact", email: "a@b.com" })
    ).rejects.toThrow(/Database is not configured in production/);

    const smtpRes = await sendSmtpMailWithRetry({
      to: "info@sieme.in",
      subject: "Test",
      html: "<p>Hi</p>",
      text: "Hi",
    });
    expect(smtpRes.ok).toBe(false);

    const tsRes = await verifyTurnstileToken("tok", "1.2.3.4");
    expect(tsRes.ok).toBe(false);

    await expect(checkRateLimit("ip:1")).rejects.toThrow(
      /Shared rate limit store is not configured in production/
    );
  });

  it("enforces CSRF origin checks", () => {
    expect(
      verifyCsrfOrigin({
        headers: { origin: "https://sieme.in", host: "sieme.in" },
      })
    ).toBe(true);
    expect(
      verifyCsrfOrigin({
        headers: { origin: "https://evil.example", host: "sieme.in" },
      })
    ).toBe(false);
  });

  it("handles signup, verification, login, 5-attempt lockout, password reset, and deletion", async () => {
    const su = await signupUser({
      name: "Asha",
      email: "asha@sieme.in",
      password: "Password123!",
      ipHash: "ip1",
      userAgent: "vitest",
    });
    expect(su.ok).toBe(true);
    expect(su.cookie).toContain("HttpOnly");

    const store = db._getMemoryStoreForTest();
    expect(store.users).toHaveLength(1);
    expect(store.users[0].password_hash).toMatch(/^scrypt:/);

    // 5 failed logins lock account
    for (let i = 0; i < 5; i++) {
      const fail = await loginUser({
        email: "asha@sieme.in",
        password: "WrongPassword",
        ipHash: "ip1",
        userAgent: "vitest",
      });
      expect(fail.ok).toBe(false);
    }
    const locked = await loginUser({
      email: "asha@sieme.in",
      password: "Password123!",
      ipHash: "ip1",
      userAgent: "vitest",
    });
    expect(locked.status).toBe(423);

    // Invalid verify & reset tokens fail cleanly
    const badVerify = await verifyEmailToken("nonexistent-token");
    expect(badVerify.ok).toBe(false);

    await requestPasswordReset("asha@sieme.in");
    const badReset = await resetPasswordWithToken("nonexistent-token", "NewPass123!");
    expect(badReset.ok).toBe(false);

    // Delete account revokes session and soft-deletes user
    const rawSession = decodeURIComponent(su.cookie.split(";")[0].split("=")[1]);
    const del = await deleteAccount(
      { headers: { cookie: `sieme_session=${encodeURIComponent(rawSession)}` } },
      "ip1"
    );
    expect(del.ok).toBe(true);
    expect(await db.findUserByEmail("asha@sieme.in")).toBeNull();
    expect(await db.findSessionByTokenHash(hashToken(rawSession))).toBeNull();
  });

  it("logs email_queue sent and dead-letter failure on Resend error", async () => {
    process.env.RESEND_API_KEY = "re_test_123";
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ message: "Resend outage" }),
    });

    const failed = await sendEmailWithRetry({
      template: "visitor_confirmation",
      to: "user@example.com",
      subject: "Test",
      html: "<p>Hi</p>",
      text: "Hi",
      maxAttempts: 2,
    });

    expect(failed.ok).toBe(false);
    const store = db._getMemoryStoreForTest();
    expect(store.emailQueue).toHaveLength(1);
    expect(store.emailQueue[0].status).toBe("dead");
    expect(store.emailQueue[0].attempts).toBe(2);
  });
});
