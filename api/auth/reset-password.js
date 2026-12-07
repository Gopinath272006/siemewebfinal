import { resetPasswordWithToken } from "../../server/auth/service.js";
import { parseJsonBody, sendJson } from "../../server/lib/http.js";
import { verifyCsrfOrigin } from "../../server/lib/security.js";
import { resetPasswordSchema } from "../../server/lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!verifyCsrfOrigin(req)) return sendJson(res, 403, { error: "Invalid request origin" });

  const body = await parseJsonBody(req).catch(() => ({}));
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, { error: parsed.error.issues[0]?.message || "Invalid reset request." });
  }

  const result = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  if (!result.ok) return sendJson(res, result.status, { error: result.error });
  return sendJson(res, 200, { ok: true, message: "Password updated. You can now log in." });
}
