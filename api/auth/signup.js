import { signupUser } from "../../server/auth/service.js";
import { parseJsonBody, sendJson } from "../../server/lib/http.js";
import { reportServerError } from "../../server/lib/sentry.js";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  verifyCsrfOrigin,
  verifyTurnstileToken,
} from "../../server/lib/security.js";
import { sanitizeText, signupSchema } from "../../server/lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!verifyCsrfOrigin(req)) return sendJson(res, 403, { error: "Invalid request origin" });

  const ip = getClientIp(req);
  const ipHash = hashIp(ip);
  const rl = await checkRateLimit(`signup:${ipHash}`, { maxHits: 8, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(res, 429, { error: "Too many signup attempts. Please wait." }, { "Retry-After": String(rl.retryAfterSec) });
  }

  try {
    const raw = await parseJsonBody(req);
    const parsed = signupSchema.safeParse(raw);
    if (!parsed.success) {
      return sendJson(res, 400, {
        error: parsed.error.issues[0]?.message || "Invalid signup details.",
      });
    }
    if (parsed.data.honeypot) return sendJson(res, 200, { ok: true });

    const ts = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
    if (!ts.ok) return sendJson(res, 400, { error: "Bot verification failed." });

    const result = await signupUser({
      name: sanitizeText(parsed.data.name, 120),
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
        message: `Account created for ${result.user.email}. Please check your inbox to verify your email.`,
      },
      { "Set-Cookie": result.cookie }
    );
  } catch (err) {
    reportServerError(err, { route: "/api/auth/signup" });
    return sendJson(res, 500, { error: "Signup failed. Please try again." });
  }
}
