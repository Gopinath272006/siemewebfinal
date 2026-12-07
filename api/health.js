import { db } from "../server/lib/db.js";
import { sendJson } from "../server/lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }
  return sendJson(res, 200, {
    ok: true,
    service: "sieme-website",
    dbMode: db.mode(),
    timestamp: new Date().toISOString(),
  });
}
