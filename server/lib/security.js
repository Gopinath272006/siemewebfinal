import crypto from "node:crypto";

export function hashIp(ip) {
  const salt = process.env.SESSION_SECRET || "sieme-default-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${ip || "unknown"}`)
    .digest("hex")
    .slice(0, 32);
}

export function getClientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "127.0.0.1";
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  const [, salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function generateToken() {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");
  return { raw, hash };
}

export function hashToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

// Shared rate limiter: Upstash Redis REST -> Supabase `rate_limits` -> in-memory (non-prod only)
const memoryBuckets = new Map();

export async function checkRateLimit(key, { maxHits = 10, windowMs = 60_000 } = {}) {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    const windowSec = Math.ceil(windowMs / 1000);
    const res = await fetch(`${upstashUrl.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", `rl:${key}`],
        ["EXPIRE", `rl:${key}`, windowSec, "NX"],
        ["TTL", `rl:${key}`],
      ]),
    });
    if (!res.ok) {
      throw new Error(`Upstash rate limit error (${res.status})`);
    }
    const [incrRes, , ttlRes] = await res.json();
    const count = Number(incrRes?.result || 1);
    const ttl = Math.max(1, Number(ttlRes?.result || windowSec));
    if (count > maxHits) {
      return { allowed: false, remaining: 0, retryAfterSec: ttl };
    }
    return { allowed: true, remaining: maxHits - count, retryAfterSec: 0 };
  }

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { db } = await import("./db.js");
    const { count, resetAt } = await db.incrementRateLimit(key, windowMs);
    if (count > maxHits) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)),
      };
    }
    return { allowed: true, remaining: maxHits - count, retryAfterSec: 0 };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Shared rate limit store is not configured in production (set UPSTASH_REDIS_REST_URL/TOKEN or SUPABASE_URL/SERVICE_ROLE_KEY)."
    );
  }

  const now = Date.now();
  const entry = memoryBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxHits - 1, retryAfterSec: 0 };
  }
  if (entry.count >= maxHits) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  entry.count += 1;
  return { allowed: true, remaining: maxHits - entry.count, retryAfterSec: 0 };
}

export function resetRateLimitsForTest() {
  memoryBuckets.clear();
}

export function verifyCsrfOrigin(req) {
  const origin = req.headers?.origin;
  const host = req.headers?.host;
  if (!origin) {
    // Allow non-browser / same-origin requests without Origin header only in dev/test or if referer matches
    return process.env.NODE_ENV !== "production" || !host;
  }
  try {
    const parsedOrigin = new URL(origin);
    const allowedHosts = new Set([host, "sieme.in", "www.sieme.in", "localhost", "127.0.0.1"]);
    if (process.env.VITE_SITE_URL) {
      allowedHosts.add(new URL(process.env.VITE_SITE_URL).host);
    }
    return allowedHosts.has(parsedOrigin.host) || parsedOrigin.hostname === "localhost";
  } catch {
    return false;
  }
}

export async function verifyTurnstileToken(token, ip) {
  const secret = process.env.TURNSTILE_SECRET || process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // In local dev / test without Turnstile secret, allow if not production
    if (process.env.NODE_ENV === "production") {
      return { ok: false, reason: "Turnstile not configured" };
    }
    return { ok: true, bypassed: true };
  }
  if (!token) {
    return { ok: false, reason: "Missing bot verification token" };
  }
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      remoteip: ip || "",
    });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
    const data = await res.json();
    return { ok: Boolean(data.success), reason: data["error-codes"]?.join(",") || "" };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}
