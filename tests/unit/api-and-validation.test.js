import { beforeEach, describe, expect, it, vi } from "vitest";
import contactHandler from "../../api/contact.js";
import healthHandler from "../../api/health.js";
import { setMailTransportForTest } from "../../server/email/smtp.js";
import { resetRateLimitsForTest } from "../../server/lib/security.js";

function createMockRes() {
  const headers = {};
  let body = "";
  return {
    statusCode: 200,
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    end(chunk) {
      body = chunk || "";
    },
    json() {
      return JSON.parse(body || "{}");
    },
    headers,
  };
}

function createMockReq(method, body = {}, headers = {}) {
  return {
    method,
    body,
    headers: { host: "localhost:5173", ...headers },
    socket: { remoteAddress: "127.0.0.1" },
  };
}

describe("SIEME SMTP Contact API", () => {
  beforeEach(() => {
    resetRateLimitsForTest();
    setMailTransportForTest(null);
  });

  it("GET /api/health returns ok", async () => {
    const res = createMockRes();
    await healthHandler(createMockReq("GET"), res);
    expect(res.statusCode).toBe(200);
    expect(res.json().ok).toBe(true);
  });

  it("POST /api/contact sends internal email to info@sieme.in and visitor confirmation", async () => {
    const sendMail = vi.fn().mockResolvedValue({ messageId: "msg-1" });
    setMailTransportForTest({ sendMail });

    const res = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "demo",
        name: "<b>Asha Rao</b>",
        email: "asha@example.com",
        company: "MedCare",
        phone: "9876543210",
        message: "<script>alert(1)</script>Interested in LVORA",
        topic: "LVORA\r\nBcc: evil@attacker.com",
        utm: { utm_source: "linkedin" },
      }),
      res
    );

    expect(res.statusCode).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(2);
    const [internalCall, visitorCall] = sendMail.mock.calls.map((c) => c[0]);
    expect(internalCall.to).toBe("info@sieme.in");
    expect(internalCall.subject).not.toMatch(/[\r\n]/);
    expect(internalCall.html).not.toContain("<script>");
    expect(visitorCall.to).toBe("asha@example.com");
  });

  it("POST /api/contact rejects invalid email", async () => {
    const res = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "contact",
        name: "Bad",
        email: "not-an-email",
        message: "Hello",
      }),
      res
    );
    expect(res.statusCode).toBe(400);
  });

  it("POST /api/contact silently drops honeypot submissions without sending mail", async () => {
    const sendMail = vi.fn();
    setMailTransportForTest({ sendMail });

    const res = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "contact",
        name: "Bot",
        email: "bot@example.com",
        message: "Spam",
        honeypot: "http://spam.example",
      }),
      res
    );
    expect(res.statusCode).toBe(200);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("POST /api/contact enforces per-IP rate limiting", async () => {
    const sendMail = vi.fn().mockResolvedValue({ messageId: "ok" });
    setMailTransportForTest({ sendMail });

    for (let i = 0; i < 10; i++) {
      const r = createMockRes();
      await contactHandler(
        createMockReq("POST", {
          type: "demo",
          name: "User",
          email: "user@example.com",
          message: "Demo",
        }),
        r
      );
      expect(r.statusCode).toBe(200);
    }

    const blocked = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "demo",
        name: "User",
        email: "user@example.com",
        message: "Demo",
      }),
      blocked
    );
    expect(blocked.statusCode).toBe(429);
  });

  it("POST /api/contact retries once on SMTP failure and returns 502 without faking success", async () => {
    const sendMail = vi.fn().mockRejectedValue(new Error("SMTP connection refused"));
    setMailTransportForTest({ sendMail });

    const res = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "contact",
        name: "Asha",
        email: "asha@example.com",
        message: "Hello",
      }),
      res
    );

    expect(sendMail).toHaveBeenCalledTimes(2);
    expect(res.statusCode).toBe(502);
    expect(res.json().error).toContain("info@sieme.in");
  });

  it("POST /api/contact accepts career resume attachment and forwards it via SMTP", async () => {
    const sendMail = vi.fn().mockResolvedValue({ messageId: "career-1" });
    setMailTransportForTest({ sendMail });

    const res = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "career",
        name: "Kiran Dev",
        email: "kiran@example.com",
        phone: "9876543210",
        topic: "Career: Senior Frontend Engineer",
        productInterest: "Senior Frontend Engineer",
        experience: "3",
        message: "Resume attached",
        attachment: {
          filename: "kiran-resume.pdf",
          contentType: "application/pdf",
          contentBase64: Buffer.from("%PDF-1.4 sample").toString("base64"),
        },
      }),
      res
    );

    expect(res.statusCode).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(2);
    expect(sendMail.mock.calls[0][0].to).toBe("info@sieme.in");
    expect(sendMail.mock.calls[0][0].subject).toContain("New Job Application Received");
    expect(sendMail.mock.calls[0][0].attachments).toHaveLength(1);
    expect(sendMail.mock.calls[0][0].attachments[0].filename).toBe("kiran-resume.pdf");
    expect(sendMail.mock.calls[1][0].to).toBe("kiran@example.com");
    expect(sendMail.mock.calls[1][0].subject).toBe("Your Application Has Been Received – SIEME");
    expect(sendMail.mock.calls[1][0].text).toContain("Human Resources Team");
  });

  it("POST /api/contact rejects spoofed non-PDF/Word attachment bytes", async () => {
    const sendMail = vi.fn();
    setMailTransportForTest({ sendMail });

    const res = createMockRes();
    await contactHandler(
      createMockReq("POST", {
        type: "career",
        name: "Kiran Dev",
        email: "kiran@example.com",
        message: "Spoofed file",
        attachment: {
          filename: "evil.pdf",
          contentType: "application/pdf",
          contentBase64: Buffer.from("<script>not-a-pdf</script>").toString("base64"),
        },
      }),
      res
    );

    expect(res.statusCode).toBe(400);
    expect(res.json().error).toContain("Invalid PDF");
    expect(sendMail).not.toHaveBeenCalled();
  });
});
