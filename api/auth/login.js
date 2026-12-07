import { loginUser } from "../../server/auth/service.js";
import { parseJsonBody, sendJson } from "../../server/lib/http.js";
import { reportServerError } from "../../server/lib/sentry.js";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  verifyCsrfOrigin,
  verifyTurnstileToken,
} from "../../server/lib/security.js";
import { loginSchema, sanitizeText } from "../../server/lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!verifyCsrfOrigin(req)) return sendJson(res, 403, { error: "Invalid request origin" });

  const ip = getClientIp(req);
  const ipHash = hashIp(ip);
  const rl = await checkRateLimit(`login:${ipHash}`, { maxHits: 12, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, { error: "Too many login attempts. Please wait." }, { "Retry-After": String(rl.retryAfterSec) });
  }

  try {
    const raw = await parseJsonBody(req);
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return sendJson(res, 400, {
        error: parsed.error.issues[0]?.message || "Invalid login details.",
      });
    }

    const ts = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
    if (!ts.ok) return sendJson(res, 400, { error: "Bot verification failed." });

    const result = await loginUser({
      email: sanitizeText(parsed.data.email, 254),
      password: parsed.data.password,
      ipHash,
      userAgent: sanitizeText(req.headers?.["user-agent"] || "", 256),
    });

    if (!result.ok) return sendJson(res, result.status, { error: result.error });

    return sendJson(
      res,
      result.status,
      {
        ok: true,
        user: result.user,
        message: `Signed in as ${result.user.email}. Welcome back!`,
      },
      { "Set-Cookie": result.cookie }
    );
  } catch (err) {
    reportServerError(err, { route: "/api/auth/login" });
    return sendJson(res, 500, { error: "Login failed. Please try again." });
  }
}
