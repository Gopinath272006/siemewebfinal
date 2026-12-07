import { logoutSession } from "../../server/auth/service.js";
import { sendJson } from "../../server/lib/http.js";
import { verifyCsrfOrigin } from "../../server/lib/security.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  if (!verifyCsrfOrigin(req)) return sendJson(res, 403, { error: "Invalid request origin" });
  const clearCookie = await logoutSession(req);
  return sendJson(res, 200, { ok: true }, { "Set-Cookie": clearCookie });
}
