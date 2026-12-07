import { deleteAccount } from "../../server/auth/service.js";
import { sendJson } from "../../server/lib/http.js";
import { getClientIp, hashIp, verifyCsrfOrigin } from "../../server/lib/security.js";

export default async function handler(req, res) {
  if (req.method !== "DELETE") return sendJson(res, 405, { error: "Method not allowed" });
  if (!verifyCsrfOrigin(req)) return sendJson(res, 403, { error: "Invalid request origin" });

  const ipHash = hashIp(getClientIp(req));
  const result = await deleteAccount(req, ipHash);
  if (!result.ok) return sendJson(res, result.status, { error: result.error });
  return sendJson(res, 200, { ok: true, message: "Account deleted." }, { "Set-Cookie": result.cookie });
}
