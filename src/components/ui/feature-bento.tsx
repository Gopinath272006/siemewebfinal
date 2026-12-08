"use client";

import type { ReactNode } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { ArrowUpRight, MountainSnow, Rainbow, type LucideIcon } from "lucide-react";
import { getIsConstrainedDevice } from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

export type FeatureBentoHeroCard = {
  badge: string;
  title: ReactNode;
  description: string;
  imageUrl?: string;
};

export type FeatureBentoStatCard = {
  value: string;
  label: string;
  Icon?: LucideIcon;
};

export type FeatureBentoFeatureCard = {
  title: string;
  description: string;
  Icon?: LucideIcon;
};

export type FeatureBentoCtaCard = {
  badge: string;
  title: ReactNode;
  href: string;
  ariaLabel?: string;
};

export type FeatureBentoProps = {
  /** Optional wrapper element id for anchor navigation. */
  id?: string;
  /** Optional header above the 6-card bento grid. */
  header?: ReactNode;
  heroCard?: FeatureBentoHeroCard;
  statTopCard?: FeatureBentoStatCard;
  featureCard?: FeatureBentoFeatureCard;
  ctaCard?: FeatureBentoCtaCard;
  statMidCard?: Pick<FeatureBentoStatCard, "value" | "label">;
  statBottomCard?: Pick<FeatureBentoStatCard, "value" | "label">;
  /** Blend seamlessly inside another tinted section instead of solid bg-background. */
  transparentBackground?: boolean;
  /** Tighten outer vertical padding when embedded inside a larger section. */
  embedded?: boolean;
  className?: string;
};

const DEFAULT_HERO: FeatureBentoHeroCard = {
  badge: "Live Ecosystem",
  title: (
    <>
      Explore Beyond
      <br />
      Boundaries
    </>
  ),
  description:
    "Discover connected hardware and context-aware intelligence built to move naturally across your day.",
};

const DEFAULT_STAT_TOP: FeatureBentoStatCard = {
  value: "4 Divisions",
  label: "Hardware, Healthcare, Workspace & ERP",
  Icon: MountainSnow,
};

const DEFAULT_FEATURE: FeatureBentoFeatureCard = {
  title: "Instant Context",
  description:
    "Predictive operational queries and structured clinical summaries unified inside BEE & LVORA.",
  Icon: Rainbow,
};

const DEFAULT_CTA: FeatureBentoCtaCard = {
  badge: "Join Waitlist",
  title: (
    <>
      Book Your
      <br />
      SI Briefing
    </>
  ),
  href: "/contact?topic=SIEME%20Intelligence#schedule-demo",
  ariaLabel: "Book your SIEME Intelligence briefing",
};

const DEFAULT_STAT_MID = {
  value: "12+",
  label: "Unified BEE Modules",
};

const DEFAULT_STAT_BOTTOM = {
  value: "100%",
  label: "Platform Reliability",
};

export const FeatureBento: React.FC<FeatureBentoProps> = ({
  id,
  header,
  heroCard = DEFAULT_HERO,
  statTopCard = DEFAULT_STAT_TOP,
  featureCard = DEFAULT_FEATURE,
  ctaCard = DEFAULT_CTA,
  statMidCard = DEFAULT_STAT_MID,
  statBottomCard = DEFAULT_STAT_BOTTOM,
  transparentBackground = false,
  embedded = false,
  className,
}) => {
  const inRouter = useInRouterContext();
  const isConstrained = getIsConstrainedDevice();
  const blurPillClass = isConstrained ? "" : "backdrop-blur-sm ";
  const TopStatIcon = statTopCard.Icon ?? MountainSnow;
  const FeatureIcon = featureCard.Icon ?? Rainbow;

  const ctaContent = (
    <>
      <div className="flex justify-between items-start gap-3">
        <span
          className={`text-xs font-bold uppercase tracking-wider bg-white/20 ${blurPillClass}px-3 py-1.5 rounded-full`}
        >
          {ctaCard.badge}
        </span>
        <div
          aria-hidden="true"
          className={`size-10 bg-white/20 ${blurPillClass}rounded-full flex items-center justify-center text-white group-hover:bg-white/30 group-hover:rotate-45 transition-all`}
        >
          <ArrowUpRight className="w-5 h-5" />
        </div>
      </div>
      <h4
        className="text-2xl font-bold leading-tight text-white"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {ctaCard.title}
      </h4>
    </>
  );

  const ctaClasses =
    "min-h-[220px] md:min-h-0 bg-neutral-900 bg-linear-to-br from-neutral-950 to-neutral-800 rounded-3xl p-8 text-white flex flex-col justify-between transition-all cursor-pointer group hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0176d3]";

  return (
    <section
      id={id}
      className={cn(
        "font-manrope",
        transparentBackground ? "bg-transparent" : "bg-background",
        embedded ? "py-2 sm:py-4" : "min-h-screen py-10",
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4">
        {header}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:auto-rows-[280px]">
          {/* Hero Card - Large */}
          <div className="min-h-[340px] md:min-h-0 md:col-span-2 md:row-span-2 bg-blue-700 bg-linear-to-br from-blue-100 via-blue-600 to-blue-500 rounded-3xl p-8 sm:p-10 text-white flex flex-col justify-end relative overflow-hidden group shadow-[0_24px_60px_-24px_rgba(3,45,96,0.4)]">
            {heroCard.imageUrl ? (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center opacity-35 group-hover:scale-105 transition-transform duration-700"
                style={{ backgroundImage: `url('${heroCard.imageUrl}')` }}
              />
            ) : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.22)_0%,transparent_68%)] group-hover:scale-110 transition-transform duration-700"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 w-full h-full bg-linear-to-t from-black/75 via-black/30 to-transparent"
            />

            <div className="relative z-10 space-y-3">
              <div
                className={`inline-flex items-center gap-2 bg-white/20 ${blurPillClass}rounded-full px-4 py-1.5 text-sm font-medium text-white`}
              >
                <span
                  aria-hidden="true"
                  className="size-2 bg-green-400 rounded-full motion-safe:animate-pulse"
                />
                {heroCard.badge}
              </div>
              <h3
                className="text-4xl sm:text-5xl font-bold tracking-tight text-white"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {heroCard.title}
              </h3>
              <p className="max-w-md text-white/95 text-base sm:text-lg leading-relaxed">
                {heroCard.description}
              </p>
            </div>
          </div>

          {/* Stats Card 1 */}
          <div className="min-h-[240px] md:min-h-0 bg-blue-600 bg-linear-to-br from-blue-500 via-blue-600 to-blue-800 rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden group transition-all hover:shadow-xl">
            <div
              aria-hidden="true"
              className="absolute -right-8 -top-8 size-32 bg-[radial-gradient(circle,rgba(255,255,255,0.26)_0%,transparent_70%)] rounded-full group-hover:scale-125 transition-transform duration-500"
            />
            <div className="relative z-10">
              <div className="size-14 text-white rounded-2xl bg-blue-700/85 flex items-center justify-center text-2xl mb-4 transition-transform duration-300 group-hover:scale-105">
                <TopStatIcon className="w-6 h-6" aria-hidden="true" />
              </div>
              <h4
                className="text-4xl font-black text-white mb-2"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {statTopCard.value}
              </h4>
              <p className="text-neutral-100 font-medium">{statTopCard.label}</p>
            </div>
          </div>

          {/* Feature Card */}
          <div className="min-h-[240px] md:min-h-0 bg-card rounded-3xl p-8 flex flex-col justify-between border border-border transition-all group hover:shadow-lg">
            <div className="size-12 rounded-lg bg-linear-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-xl font-bold transition-transform duration-300 group-hover:scale-110">
              <FeatureIcon className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h4
                className="text-2xl font-bold text-card-foreground"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {featureCard.title}
              </h4>
              <p className="text-muted-foreground leading-relaxed">
                {featureCard.description}
              </p>
            </div>
          </div>

          {/* CTA Card */}
          {inRouter ? (
            <Link
              to={ctaCard.href}
              aria-label={ctaCard.ariaLabel ?? ctaCard.badge}
              className={ctaClasses}
            >
              {ctaContent}
            </Link>
          ) : (
            <a
              href={ctaCard.href}
              aria-label={ctaCard.ariaLabel ?? ctaCard.badge}
              className={ctaClasses}
            >
              {ctaContent}
            </a>
          )}

          {/* Stats Card 2 */}
          <div className="min-h-[220px] md:min-h-0 bg-gray-950 rounded-3xl p-8 text-white flex flex-col justify-center gap-3 relative overflow-hidden group">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-br from-purple-600/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
            <span
              aria-hidden="true"
              className="absolute top-5 right-5 flex size-3"
            >
              <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-blue-500" />
            </span>
            <div className="relative z-10">
              <span className="text-5xl font-black bg-linear-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
                {statMidCard.value}
              </span>
              <p className="text-sm uppercase tracking-widest text-neutral-300 font-semibold mt-2">
                {statMidCard.label}
              </p>
            </div>
          </div>

          {/* Stats Card 3 */}
          <div className="min-h-[220px] md:min-h-0 bg-blue-600 bg-linear-to-br from-blue-500 to-blue-700 rounded-3xl p-8 text-white flex flex-col justify-center gap-3 relative overflow-hidden group hover:shadow-2xl transition-all">
            <div
              aria-hidden="true"
              className="absolute -bottom-10 -right-10 size-40 bg-[radial-gradient(circle,rgba(255,255,255,0.22)_0%,transparent_70%)] rounded-full group-hover:scale-125 transition-transform duration-500"
            />
            <div className="relative z-10">
              <span className="text-5xl font-black text-white">
                {statBottomCard.value}
              </span>
              <p className="text-sm uppercase tracking-widest text-blue-100 font-semibold mt-2">
                {statBottomCard.label}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureBento;
