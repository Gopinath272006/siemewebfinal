const PII_KEYS = new Set(["password", "token", "cookie", "authorization", "email", "phone"]);

export function scrubPii(obj) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(scrubPii);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (PII_KEYS.has(k.toLowerCase())) {
      out[k] = "[REDACTED]";
    } else if (typeof v === "object" && v !== null) {
      out[k] = scrubPii(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function reportServerError(err, context = {}) {
  const safeContext = scrubPii(context);
  console.error("[sieme-error]", err?.message || err, safeContext);
  // If SENTRY_DSN is configured, Sentry envelope dispatch can be added here
}
