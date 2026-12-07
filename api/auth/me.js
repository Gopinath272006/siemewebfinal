import { getSessionUser } from "../../server/auth/service.js";
import { sendJson } from "../../server/lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });
  const session = await getSessionUser(req);
  if (!session) return sendJson(res, 200, { authenticated: false, user: null });
  return sendJson(res, 200, { authenticated: true, user: session.user });
}
