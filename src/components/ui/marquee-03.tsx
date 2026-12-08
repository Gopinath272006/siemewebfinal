"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee-03-utils/marquee";
import { cn } from "@/lib/utils";

export type VerticalMarqueeItem = {
  name: string;
  username: string;
  body: string;
  /** Optional avatar image path; renders a crisp monogram badge when omitted. */
  profile?: string;
  /** Optional 2-letter monogram fallback when no image profile is provided. */
  badge?: string;
};

const DEFAULT_ITEMS: VerticalMarqueeItem[] = [
  {
    name: "LVORA Clinical Suite",
    username: "@lvora · Healthcare",
    badge: "LV",
    body: "Unifies patient management, pharmacy, medical records, billing, and multi-branch clinical analytics inside one calm interface.",
  },
  {
    name: "SPACE Workspace",
    username: "@space · Team & HR OS",
    badge: "SP",
    body: "Brings meeting schedules, employee self-service portals, structured HR interviews, and team collaboration into one shared rhythm.",
  },
  {
    name: "BEE Enterprise ERP",
    username: "@bee · Operations",
    badge: "BE",
    body: "Connects engineering, planning, purchase, inventory, quality, production, finance, and sales under real-time operational control.",
  },
  {
    name: "SIEME Watch",
    username: "@watch · Waitlist Open",
    badge: "SW",
    body: "Continuous biometric health, fitness tracking, and daily readiness synced seamlessly across your personal and work routine.",
  },
  {
    name: "SIEME Audio & Drive",
    username: "@mobility · Hardware",
    badge: "AD",
    body: "Adaptive spatial sound and voice-first clarity paired with live cabin routing and connected diagnostics for every drive.",
  },
  {
    name: "BEE & LVORA SI",
    username: "@sieme_si · In development",
    badge: "SI",
    body: "Context-aware operational queries and structured clinical summaries built directly into the workflows you use every day.",
  },
  {
    name: "LVORA Multi-Branch",
    username: "@lvora · Clinics",
    badge: "LB",
    body: "Coordinated scheduling, patient intake, and real-time clinical oversight engineered to scale cleanly across clinic locations.",
  },
  {
    name: "SPACE Portal & Align",
    username: "@space · Workflows",
    badge: "SA",
    body: "Clear task ownership, help centre knowledge bases, and self-service portals built so nothing falls between team handoffs.",
  },
  {
    name: "BEE Quality & Finance",
    username: "@bee · Compliance",
    badge: "BQ",
    body: "Structured batch quality inspection, multi-warehouse stock visibility, and automated GST accounting inside one unified system.",
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "SI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ReviewCard({ profile, badge, name, username, body }: VerticalMarqueeItem) {
  return (
    <Card className="relative w-full max-w-sm cursor-pointer overflow-hidden border border-border bg-card shadow-none p-4 transition-colors hover:border-zinc-300">
      <CardContent className="p-0 flex flex-col gap-2">
        <div className="flex flex-row items-center gap-2.5">
          {profile ? (
            <img
              className="rounded-full object-cover border border-border"
              width={32}
              height={32}
              alt={name}
              src={profile}
            />
          ) : (
            <span
              aria-hidden="true"
              className="size-8 rounded-full bg-foreground text-background text-[10px] font-mono font-semibold flex items-center justify-center shrink-0"
            >
              {badge || getInitials(name)}
            </span>
          )}
          <div className="flex flex-col min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{name}</p>
            <p className="text-xs font-medium text-muted-foreground truncate">
              {username}
            </p>
          </div>
        </div>
        <p className="text-sm text-foreground leading-relaxed">{body}</p>
      </CardContent>
    </Card>
  );
}

export function VerticalMarqueeDemo({
  items = DEFAULT_ITEMS,
  className,
}: {
  items?: VerticalMarqueeItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex h-125 w-full flex-row items-center justify-center overflow-hidden",
        className
      )}
    >
      <div className="flex flex-row items-center justify-center w-full max-w-6xl gap-4 px-4 h-full">
        <Marquee
          pauseOnHover
          vertical
          className="[--duration:20s] h-full sm:flex hidden flex-1"
        >
          {items
            .filter((_, i) => i % 3 === 0)
            .map((item, idx) => (
              <ReviewCard key={`col1-${item.name}-${idx}`} {...item} />
            ))}
        </Marquee>
        <Marquee
          reverse
          pauseOnHover
          vertical
          className="[--duration:20s] h-full hidden sm:flex flex-1"
        >
          {items
            .filter((_, i) => i % 3 === 1)
            .map((item, idx) => (
              <ReviewCard key={`col2-${item.name}-${idx}`} {...item} />
            ))}
        </Marquee>
        <Marquee
          pauseOnHover
          vertical
          className="[--duration:20s] h-full hidden lg:flex flex-1"
        >
          {items
            .filter((_, i) => i % 3 === 2)
            .map((item, idx) => (
              <ReviewCard key={`col3-${item.name}-${idx}`} {...item} />
            ))}
        </Marquee>
        <Marquee
          pauseOnHover
          vertical
          className="[--duration:20s] h-full sm:hidden flex flex-1"
        >
          {items.map((item, idx) => (
            <ReviewCard key={`mobile-${item.name}-${idx}`} {...item} />
          ))}
        </Marquee>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-background"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background"
      />
    </div>
  );
}

export default VerticalMarqueeDemo;
