import { useEffect, useRef } from "react";
import { siteConfig } from "../config/site";

export default function TurnstileWidget({ onVerify }) {
  const containerRef = useRef(null);
  const siteKey = siteConfig.integrations.turnstileSiteKey;

  useEffect(() => {
    if (!siteKey || !containerRef.current || typeof window === "undefined") return;

    const renderWidget = () => {
      if (!window.turnstile || !containerRef.current) return;
      containerRef.current.innerHTML = "";
      window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        callback: (token) => onVerify?.(token),
        "expired-callback": () => onVerify?.(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const existing = document.querySelector('script[data-turnstile="true"]');
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.turnstile = "true";
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else {
      existing.addEventListener("load", renderWidget, { once: true });
    }
  }, [siteKey, onVerify]);

  if (!siteKey) return null;
  return <div ref={containerRef} className="my-2" />;
}
