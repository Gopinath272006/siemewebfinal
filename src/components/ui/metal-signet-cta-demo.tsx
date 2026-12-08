import { MetalSignetCta } from "@/components/ui/metal-signet-cta";

export default function MetalSignetCtaDemo() {
  return (
    <div className="w-full font-body">
      <MetalSignetCta
        theme="monochrome"
        variant="hero"
        layout="fullscreen"
        tone="dark"
        showControls={false}
        as="h1"
        kicker="SIEME Intelligence · Watch, Audio, Drive & Applied SI"
        headline="SIEME powers the"
        accent="Intelligence across every device."
        body="SIEME Intelligence turns technology into a natural companion — understanding context, anticipating needs and helping devices feel less like tools and more like part of life."
        primary={{ label: "Book SI briefing", href: "/contact?topic=SIEME%20Intelligence#schedule-demo" }}
        secondary={{ label: "Explore ecosystem", href: "#sieme-intelligence" }}
        facts={["Watch, Audio & Drive Waitlist Open", "BEE SI & LVORA SI In Development", "100% Platform Reliability"]}
      />
    </div>
  );
}
