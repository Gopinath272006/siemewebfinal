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
      className="fixed bottom-3 inset-x-3 sm:left-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-[400px] z-50 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-[0_20px_50px_-14px_rgba(17,17,17,0.16)]"
    >
      <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0176d3]">
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full bg-[#0a45ff] shrink-0"
        />
        <span>Cookie Preferences</span>
      </div>

      <p className="mt-2.5 text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
        We use essential cookies for security and session handling, and optional
        analytics cookies only with your consent. Read our{" "}
        <Link
          to="/cookies"
          className="text-[#0176d3] hover:text-[#0a45ff] font-semibold underline underline-offset-2 transition-colors"
        >
          Cookie Policy
        </Link>
        .
      </p>

      <div className="mt-4 grid grid-cols-2 sm:flex sm:items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleChoice(true)}
          className="inline-flex items-center justify-center h-10 px-4 sm:px-5 rounded-full bg-[#0a45ff] hover:bg-[#0035db] text-white text-xs font-semibold shadow-[0_8px_20px_-6px_rgba(10,69,255,0.45)] transition-colors cursor-pointer whitespace-nowrap"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => handleChoice(false)}
          className="inline-flex items-center justify-center h-10 px-4 sm:px-5 rounded-full border border-zinc-200 bg-[#fafafa] hover:bg-zinc-100 hover:border-zinc-300 text-[#111111] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
