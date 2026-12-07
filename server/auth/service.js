import { db } from "../lib/db.js";
import { sendEmailWithRetry } from "../email/mailer.js";
import {
  buildPasswordResetEmail,
  buildVerificationEmail,
} from "../email/templates.js";
import { parseCookies, serializeCookie } from "../lib/http.js";
import {
  generateToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../lib/security.js";

const SESSION_COOKIE_NAME = "sieme_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function sessionCookieHeader(token, maxAgeSeconds) {
  return serializeCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "Lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function signupUser({ name, email, password, ipHash, userAgent }) {
  const existing = await db.findUserByEmail(email);
  if (existing) {
    return { ok: false, status: 409, error: "An account with this email already exists." };
  }

  const passwordHash = hashPassword(password);
  const user = await db.createUser({ email, name, passwordHash });

  const { raw, hash } = generateToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await db.createAuthToken({
    userId: user.id,
    tokenHash: hash,
    tokenType: "verify_email",
    expiresAt,
  });

  const siteUrl = (process.env.VITE_SITE_URL || "https://sieme.in").replace(/\/$/, "");
  const verifyUrl = `${siteUrl}/auth?verifyToken=${encodeURIComponent(raw)}`;
  await sendEmailWithRetry({
    template: "email_verification",
    to: user.email,
    ...buildVerificationEmail({ name: user.name, verifyUrl }),
  });

  await db.logAudit({
    actorId: user.id,
    action: "user.signup",
    entityType: "user",
    entityId: user.id,
    ipHash,
  });

  // Create session cookie immediately (email_verified=false until clicked)
  const sessionTok = generateToken();
  await db.createSession({
    userId: user.id,
    tokenHash: sessionTok.hash,
    expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString(),
    ipHash,
    userAgent,
  });

  return {
    ok: true,
    status: 201,
    cookie: sessionCookieHeader(sessionTok.raw, SESSION_TTL_SECONDS),
    user: { id: user.id, email: user.email, name: user.name, emailVerified: false },
  };
}

export async function loginUser({ email, password, ipHash, userAgent }) {
  const user = await db.findUserByEmail(email);
  if (!user) {
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    return {
      ok: false,
      status: 423,
      error: "Account temporarily locked due to repeated failed attempts. Try again in 15 minutes.",
    };
  }

  const valid = verifyPassword(password, user.password_hash);
  if (!valid) {
    const attempts = (user.failed_login_attempts || 0) + 1;
    const lockedUntil =
      attempts >= MAX_FAILED_ATTEMPTS
        ? new Date(Date.now() + LOCK_DURATION_MS).toISOString()
        : null;

    await db.updateUser(user.id, {
      failed_login_attempts: attempts,
      locked_until: lockedUntil,
    });
    await db.logAudit({
      actorId: user.id,
      action: "user.login_failed",
      entityType: "user",
      entityId: user.id,
      metadata: { attempts },
      ipHash,
    });
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  await db.updateUser(user.id, { failed_login_attempts: 0, locked_until: null });

  const sessionTok = generateToken();
  await db.createSession({
    userId: user.id,
    tokenHash: sessionTok.hash,
    expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString(),
    ipHash,
    userAgent,
  });

  await db.logAudit({
    actorId: user.id,
    action: "user.login",
    entityType: "user",
    entityId: user.id,
    ipHash,
  });

  return {
    ok: true,
    status: 200,
    cookie: sessionCookieHeader(sessionTok.raw, SESSION_TTL_SECONDS),
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerified: Boolean(user.email_verified),
    },
  };
}

export async function getSessionUser(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;
  const session = await db.findSessionByTokenHash(hashToken(rawToken));
  if (!session) return null;
  const user = await db.findUserById(session.user_id);
  if (!user) return null;
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerified: Boolean(user.email_verified),
    },
    tokenHash: session.token_hash,
  };
}

export async function logoutSession(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (rawToken) {
    await db.revokeSession(hashToken(rawToken));
  }
  return sessionCookieHeader("", 0);
}

export async function verifyEmailToken(rawToken) {
  const token = await db.consumeAuthToken(hashToken(rawToken), "verify_email");
  if (!token) {
    return { ok: false, status: 400, error: "Verification link is invalid or expired." };
  }
  await db.updateUser(token.user_id, {
    email_verified: true,
    email_verified_at: new Date().toISOString(),
  });
  return { ok: true, status: 200 };
}

export async function requestPasswordReset(email) {
  const user = await db.findUserByEmail(email);
  if (user) {
    const { raw, hash } = generateToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour
    await db.createAuthToken({
      userId: user.id,
      tokenHash: hash,
      tokenType: "password_reset",
      expiresAt,
    });
    const siteUrl = (process.env.VITE_SITE_URL || "https://sieme.in").replace(/\/$/, "");
    const resetUrl = `${siteUrl}/auth?resetToken=${encodeURIComponent(raw)}`;
    await sendEmailWithRetry({
      template: "password_reset",
      to: user.email,
      ...buildPasswordResetEmail({ name: user.name, resetUrl }),
    });
  }
  // Always return generic success to prevent email enumeration
  return { ok: true, status: 200 };
}

export async function resetPasswordWithToken(rawToken, newPassword) {
  const token = await db.consumeAuthToken(hashToken(rawToken), "password_reset");
  if (!token) {
    return { ok: false, status: 400, error: "Password reset link is invalid or expired." };
  }
  const passwordHash = hashPassword(newPassword);
  await db.updateUser(token.user_id, {
    password_hash: passwordHash,
    failed_login_attempts: 0,
    locked_until: null,
  });
  return { ok: true, status: 200 };
}

export async function deleteAccount(req, ipHash) {
  const session = await getSessionUser(req);
  if (!session) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  await db.updateUser(session.user.id, { deleted_at: new Date().toISOString() });
  await db.revokeSession(session.tokenHash);
  await db.logAudit({
    actorId: session.user.id,
    action: "user.deleted",
    entityType: "user",
    entityId: session.user.id,
    ipHash,
  });
  return { ok: true, status: 200, cookie: sessionCookieHeader("", 0) };
}
