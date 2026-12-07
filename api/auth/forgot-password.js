import { requestPasswordReset } from "../../server/auth/service.js";
import { parseJsonBody, sendJson } from "../../server/lib/http.js";
import { checkRateLimit, getClientIp, hashIp, verifyCsrfOrigin } from "../../server/lib/security.js";
import { forgotPasswordSchema } from "../../server/lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!verifyCsrfOrigin(req)) return sendJson(res, 403, { error: "Invalid request origin" });

  const ipHash = hashIp(getClientIp(req));
  const rl = await checkRateLimit(`forgot:${ipHash}`, { maxHits: 5, windowMs: 60_000 });
  if (!rl.allowed) return sendJson(res, 429, { error: "Too many requests." });

  const body = await parseJsonBody(req).catch(() => ({}));
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) return sendJson(res, 400, { error: "Valid email is required." });

  await requestPasswordReset(parsed.data.email);
  return sendJson(res, 200, {
    ok: true,
    message: "If an account exists for that email, a password reset link has been sent.",
  });
}
