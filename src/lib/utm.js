const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
const STORAGE_KEY = "sieme_utm_params";

export function captureUtmParams(search = typeof window !== "undefined" ? window.location.search : "") {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(search);
  const found = {};
  for (const key of UTM_KEYS) {
    const val = params.get(key);
    if (val) found[key] = val.slice(0, 120);
  }
  if (Object.keys(found).length > 0) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    } catch {
      // Ignore storage errors in restricted contexts
    }
    return found;
  }
  return getStoredUtmParams();
}

export function getStoredUtmParams() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
