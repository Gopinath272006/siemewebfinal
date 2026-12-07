import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getConsentChoice,
  loadAnalyticsIfConsented,
  saveConsentChoice,
} from "../lib/analytics";

export default function ConsentManager() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const existing = getConsentChoice();
    if (!existing) {
      setVisible(true);
    } else if (existing.analytics) {
      loadAnalyticsIfConsented();
    }

    const handleOpen = () => setVisible(true);
    window.addEventListener("sieme:open-cookie-consent", handleOpen);
    return () => window.removeEventListener("sieme:open-cookie-consent", handleOpen);
  }, []);

  if (!visible) return null;

  const handleChoice = (accepted) => {
    saveConsentChoice(accepted);
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:max-w-md z-50 glass-card rounded-2xl p-5 shadow-xl"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-teal-700 font-semibold">
        Cookie Preferences
      </p>
      <p className="mt-2 text-xs sm:text-sm text-zinc-700 leading-relaxed">
        We use essential cookies for security and session handling, and optional
        analytics cookies only with your consent. Read our{" "}
        <Link to="/cookies" className="text-teal-700 font-semibold underline">
          Cookie Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => handleChoice(true)}
          className="px-4 py-2 rounded-xl bg-blue-950 hover:bg-teal-600 text-white text-xs font-semibold transition cursor-pointer"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => handleChoice(false)}
          className="px-4 py-2 rounded-xl border border-zinc-300 hover:bg-zinc-950 hover:text-white text-zinc-900 text-xs font-semibold transition cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
