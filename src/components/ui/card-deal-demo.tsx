"use client";

import type { ReactNode } from "react";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";

const settings = {
  tint: "#0a45ff",
  curl: 100,
};

function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        animation: `rh-rise 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s both`,
      }}
    >
      <style>{`@keyframes rh-rise { from { opacity: 0; transform: translateY(28px); } } @media (prefers-reduced-motion: reduce) { @keyframes rh-rise { from { opacity: 0; } } }`}</style>
      {children}
    </div>
  );
}

const ITEMS = [
  {
    title: "Watch",
    line: "More than a watch — your intelligent companion for life.",
  },
  {
    title: "Audio",
    line: "Immersive sound. Intelligent assistance. A better way to experience audio.",
  },
  {
    title: "Drive",
    line: "Beyond driving. A more intelligent, connected and effortless cockpit.",
  },
  { title: "Platform SI", line: "Predictive ERP and clinical intelligence." },
];

const CARDS: DealCard[] = ITEMS.map((c) => ({
  label: `${c.title}: ${c.line}`,
  content: (
    <div className="h-full w-full bg-[var(--deal-bg,#fff)] text-[var(--deal-ink,#032d60)] [container-type:size]">
      <div className="flex h-full flex-col justify-between p-[6cqw]">
        <span className="text-[8cqw] leading-none font-medium tracking-[-0.03em]">
          {c.title}
        </span>
        <span className="max-w-[70%] text-[3.8cqw] leading-[1.3] text-[var(--deal-mute,#1e3a5f)]">
          {c.line}
        </span>
      </div>
    </div>
  ),
}));

export default function CardDealDemo(props: Partial<typeof settings> = {}) {
  const v = { ...settings, ...props };

  return (
    <div className="min-h-svh w-full font-sans bg-white text-white">
      <CardDeal cards={CARDS} tint={String(v.tint)} curl={Number(v.curl)}>
        <div className="absolute inset-0 bg-[#040a26]" />
        <div
          className="absolute inset-x-[-20%] bottom-0 h-[110svh]"
          style={{
            opacity: "calc(0.08 + var(--form) * 0.92)",
            translate: "0 calc((1 - var(--form)) * 18svh)",
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(55%_62%_at_50%_100%,#dfe7ff_0%,#7d9bff_16%,#2f63ff_32%,#0a45ff_46%,#0a2a9e_64%,#071547_82%,transparent_96%)]" />
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[24svh] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.4)_55%,rgba(255,255,255,0.85)_82%,#fff_100%)]"
          style={{ opacity: "clamp(0, (var(--form) - 0.6) * 2.5, 1)" }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 pb-[6svh] text-center">
          <Rise>
            <h2
              className="mx-auto max-w-6xl text-[clamp(1.35rem,3.1vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.035em]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <span className="block sm:whitespace-nowrap">
                Beyond assistance.
              </span>
              <span className="block text-white/60 sm:whitespace-nowrap">
                Intelligence that works with you, wherever you are.
              </span>
            </h2>
          </Rise>
        </div>
      </CardDeal>
      <section className="flex min-h-[38svh] items-center justify-center px-5 text-center text-[#032d60]">
        <p className="text-[clamp(1.75rem,3.6vw,2.5rem)] font-bold tracking-[-0.025em]">
          All Dealt. <span className="text-[#0176d3]">Point at the Grid.</span>
        </p>
      </section>
    </div>
  );
}
