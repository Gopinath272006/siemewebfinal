import { verifyEmailToken } from "../../server/auth/service.js";
import { parseJsonBody, sendJson } from "../../server/lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  const body = await parseJsonBody(req).catch(() => ({}));
  if (!body?.token) return sendJson(res, 400, { error: "Verification token is required." });
  const result = await verifyEmailToken(body.token);
  if (!result.ok) return sendJson(res, result.status, { error: result.error });
  return sendJson(res, 200, { ok: true, message: "Email verified successfully!" });
}
