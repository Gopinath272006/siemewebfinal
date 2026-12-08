"use client";

import * as React from "react";
import { useId, useRef } from "react";
import { Link } from "react-router-dom";
import type { Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { TimelineContent } from "@/components/ui/timeline-animation";
import { VerticalCutReveal } from "@/components/ui/vertical-cut-reveal";
import { SocialIcon, type SocialPlatform } from "@/components/ui/social-icon";
import { siteConfig } from "@/config/site";
import { getIsConstrainedDevice } from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

export interface AboutStatItem {
  value: string;
  label: string;
}

export interface AboutSocialLink {
  label: string;
  href: string;
  platform: SocialPlatform;
}

export interface AboutSection3Props {
  id?: string;
  className?: string;
  eyebrow?: string;
  headline?: string;
  leadParagraph?: string;
  secondaryParagraph?: string;
  detailParagraph?: string;
  brandName?: string;
  brandTagline?: string;
  ctaPrompt?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  leftStats?: AboutStatItem[];
  featuredStat?: AboutStatItem;
  featuredSubStat?: AboutStatItem;
  socialLinks?: AboutSocialLink[];
}

const DEFAULT_HERO_IMAGE = "/PHOTO-2026-12-04-16-21-09.jpg";

const getRevealVariants = (constrained: boolean): Variants => ({
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    ...(constrained ? {} : { filter: "blur(0px)" }),
    transition: {
      delay: constrained ? Math.min(i, 6) * 0.035 : Math.min(i, 14) * 0.075,
      duration: constrained ? 0.3 : 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  hidden: {
    ...(constrained ? {} : { filter: "blur(10px)" }),
    y: -16,
    opacity: 0,
  },
});

const getScaleVariants = (constrained: boolean): Variants => ({
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    ...(constrained ? {} : { filter: "blur(0px)" }),
    transition: {
      delay: constrained ? Math.min(i, 6) * 0.035 : Math.min(i, 14) * 0.075,
      duration: constrained ? 0.35 : 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  hidden: {
    ...(constrained ? {} : { filter: "blur(10px)" }),
    scale: 0.985,
    opacity: 0,
  },
});

export default function AboutSection3({
  id,
  className,
  eyebrow = "DISCOVER SIEME",
  headline = "Discover SIEME. Precision Experienced by Everyone.",
  leadParagraph = "At SIEME, we envision a future where the world\u2019s finest technology is not reserved for a privileged few \u2014 it is experienced by everyone.",
  secondaryParagraph = "We exist to remove the barriers between aspiration and ownership, transforming exceptional innovation into an everyday reality.",
  detailParagraph = "Every SIEME creation is an expression of precision, elegance, and purpose. Designed with uncompromising attention to detail and engineered with intelligent performance, our products deliver experiences that are as emotionally inspiring as they are technologically advanced.",
  brandName = siteConfig.brand.name,
  brandTagline = "Intelligent Luxury | SaaS & Hardware",
  ctaPrompt = "Ready to bring enterprise intelligence and refined craftsmanship to your organization?",
  ctaLabel = "BOOK A BRIEFING",
  ctaHref = "/contact#schedule-demo",
  imageSrc = DEFAULT_HERO_IMAGE,
  imageAlt = "SIEME headquarters architectural facade with illuminated SIEME signage, warm timber entrance, and lush greenery",
  leftStats = [
    { value: "4", label: "flagship divisions" },
    { value: "SaaS +", label: "hardware systems" },
  ],
  featuredStat = {
    value: siteConfig.claims.reliabilityValue,
    label: "UPTIME",
  },
  featuredSubStat = {
    value: "Enterprise",
    label: "reliability",
  },
  socialLinks = [
    {
      label: "SIEME on Facebook",
      href: siteConfig.social.facebook || "/contact?topic=Facebook",
      platform: "facebook",
    },
    {
      label: "SIEME on Instagram",
      href: siteConfig.social.instagram || "/contact?topic=Instagram",
      platform: "instagram",
    },
    {
      label: "SIEME on LinkedIn",
      href: siteConfig.social.linkedin || "/contact?topic=LinkedIn",
      platform: "linkedin",
    },
    {
      label: "SIEME on YouTube",
      href: siteConfig.social.youtube || "/contact?topic=YouTube",
      platform: "youtube",
    },
  ],
}: AboutSection3Props) {
  const heroRef = useRef<HTMLDivElement>(null);
  const rawId = useId();
  const clipId = `clip-inverted-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const isConstrained = getIsConstrainedDevice();
  const revealVariants = getRevealVariants(isConstrained);
  const scaleVariants = getScaleVariants(isConstrained);

  return (
    <section
      id={id}
      ref={heroRef}
      aria-label={eyebrow}
      className={cn(
        "relative z-10 py-14 md:py-20 px-6 sm:px-10 lg:px-14 bg-white scroll-mt-24",
        className
      )}
    >
      <div className="max-w-7xl mx-auto">
        <div className="relative">
          {/* Header carved into the top-left inverted architectural cutout */}
          <div className="flex justify-between items-center mb-3 md:mb-0 md:w-[83%] md:absolute lg:top-3 md:top-1 z-10">
            <div className="flex items-center gap-2.5 text-xl">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#0a45ff] inline-block shrink-0"
              />
              <TimelineContent
                as="span"
                animationNum={0}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="font-mono text-xs sm:text-[13px] font-semibold uppercase tracking-[0.2em] text-[#0176d3]"
              >
                {eyebrow}
              </TimelineContent>
            </div>

            <div className="flex gap-2 sm:gap-3 md:gap-4">
              {socialLinks.map((item, idx) => {
                const isExternal = /^https?:\/\//i.test(item.href);
                const tileClasses =
                  "w-7 h-7 sm:w-8 sm:h-8 border border-zinc-200 bg-[#fafafa] hover:bg-[#0a45ff] hover:border-[#0a45ff] text-zinc-700 hover:text-white rounded-lg flex items-center justify-center transition-colors duration-200 shadow-xs";

                return (
                  <TimelineContent
                    key={item.label}
                    as="div"
                    animationNum={idx}
                    timelineRef={heroRef}
                    customVariants={revealVariants}
                  >
                    {isExternal ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        className={tileClasses}
                      >
                        <SocialIcon platform={item.platform} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </a>
                    ) : (
                      <Link
                        to={item.href}
                        aria-label={item.label}
                        title={item.label}
                        className={tileClasses}
                      >
                        <SocialIcon platform={item.platform} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </Link>
                    )}
                  </TimelineContent>
                );
              })}
            </div>
          </div>

          {/* Architectural hero canvas clipped by #clip-inverted */}
          <TimelineContent
            as="figure"
            animationNum={4}
            timelineRef={heroRef}
            customVariants={scaleVariants}
            className="relative group"
          >
            <svg
              className="w-full aspect-[100/40] block drop-shadow-[0_18px_36px_rgba(0,0,0,0.08)]"
              viewBox="0 0 100 40"
              role="img"
              aria-label={imageAlt}
            >
              <defs>
                <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                  <path
                    d="M0.0998072 1H0.422076H0.749756C0.767072 1 0.774207 0.961783 0.77561 0.942675V0.807325C0.777053 0.743631 0.791844 0.731953 0.799059 0.734076H0.969813C0.996268 0.730255 1.00088 0.693206 0.999875 0.675159V0.0700637C0.999875 0.0254777 0.985045 0.00477707 0.977629 0H0.902473C0.854975 0 0.890448 0.138535 0.850165 0.138535H0.0204424C0.00408849 0.142357 0 0.180467 0 0.199045V0.410828C0 0.449045 0.0136283 0.46603 0.0204424 0.469745H0.0523086C0.0696245 0.471019 0.0735527 0.497877 0.0733523 0.511146V0.915605C0.0723903 0.983121 0.090588 1 0.0998072 1Z"
                    fill="#D9D9D9"
                  />
                </clipPath>
              </defs>
              <image
                clipPath={`url(#${clipId})`}
                preserveAspectRatio="xMidYMid slice"
                width="100%"
                height="100%"
                href={imageSrc}
              />
            </svg>
          </TimelineContent>

          {/* Metrics Strip + Bottom-Right Inverted Notch Callout */}
          <div className="flex flex-wrap lg:justify-start justify-between items-center py-3 text-sm gap-x-6 gap-y-2">
            <TimelineContent
              as="div"
              animationNum={5}
              timelineRef={heroRef}
              customVariants={revealVariants}
              className="flex flex-wrap gap-x-4 gap-y-1"
            >
              {leftStats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2 mb-1 sm:text-base text-xs"
                >
                  <span className="text-[#0176d3] font-semibold">{stat.value}</span>
                  <span className="text-zinc-600">{stat.label}</span>
                  {idx < leftStats.length - 1 && (
                    <span className="text-zinc-300" aria-hidden="true">
                      |
                    </span>
                  )}
                </div>
              ))}
            </TimelineContent>

            <div className="lg:absolute lg:right-0 lg:bottom-12 xl:bottom-14 lg:w-[21.5%] lg:pl-2 flex lg:flex-col flex-wrap lg:gap-0.5 gap-x-4 gap-y-1 items-baseline lg:items-start">
              <TimelineContent
                as="div"
                animationNum={6}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="flex lg:text-2xl xl:text-3xl sm:text-xl text-lg items-baseline gap-1.5 mb-1 whitespace-nowrap"
              >
                <span className="text-[#0a45ff] font-semibold">
                  {featuredStat.value}
                </span>
                <span className="text-[#111111] font-semibold uppercase tracking-tight">
                  {featuredStat.label}
                </span>
              </TimelineContent>

              <TimelineContent
                as="div"
                animationNum={7}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="flex items-center gap-1.5 mb-1 text-xs xl:text-sm whitespace-nowrap"
              >
                <span className="text-[#0176d3] font-semibold">
                  {featuredSubStat.value}
                </span>
                <span className="text-zinc-600">{featuredSubStat.label}</span>
              </TimelineContent>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-3 gap-8 pt-4 md:pt-6">
          <div className="md:col-span-2">
            <h2
              className="sm:text-4xl md:text-5xl text-[2rem] leading-[1.06] font-semibold tracking-[-0.032em] text-[#111111] mb-6 md:mb-8"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <VerticalCutReveal
                splitBy="words"
                staggerDuration={0.07}
                staggerFrom="first"
                reverse={true}
                triggerOnView={true}
                wordLevelClassName="pb-1"
                transition={{
                  type: "spring",
                  stiffness: 250,
                  damping: 28,
                  delay: 0.1,
                }}
              >
                {headline}
              </VerticalCutReveal>
            </h2>

            <TimelineContent
              as="div"
              animationNum={8}
              timelineRef={heroRef}
              customVariants={revealVariants}
              className="grid md:grid-cols-2 gap-6 lg:gap-8 text-neutral-600"
            >
              <TimelineContent
                as="div"
                animationNum={9}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="text-sm sm:text-base space-y-4"
              >
                <p className="leading-relaxed font-medium text-neutral-950">
                  {leadParagraph}
                </p>
                <p className="leading-relaxed text-neutral-600">
                  {secondaryParagraph}
                </p>
              </TimelineContent>

              <TimelineContent
                as="div"
                animationNum={10}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="text-sm sm:text-base"
              >
                <p className="leading-relaxed text-neutral-600">
                  {detailParagraph}
                </p>
              </TimelineContent>
            </TimelineContent>
          </div>

          <div className="md:col-span-1">
            <div className="text-left md:text-right">
              <TimelineContent
                as="div"
                animationNum={11}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="text-[#111111] text-2xl font-semibold tracking-[0.2em] mb-1.5"
              >
                {brandName}
              </TimelineContent>

              <TimelineContent
                as="div"
                animationNum={12}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="text-[#0176d3] font-mono text-xs font-semibold uppercase tracking-[0.14em] mb-6 md:mb-8"
              >
                {brandTagline}
              </TimelineContent>

              <TimelineContent
                as="div"
                animationNum={13}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="mb-6"
              >
                <p className="text-[#111111] font-medium leading-relaxed">
                  {ctaPrompt}
                </p>
              </TimelineContent>

              <TimelineContent
                as="div"
                animationNum={14}
                timelineRef={heroRef}
                customVariants={revealVariants}
                className="flex md:justify-end"
              >
                <Link
                  to={ctaHref}
                  className="bg-[#0a45ff] hover:bg-[#0035db] shadow-[0_10px_24px_-8px_rgba(10,69,255,0.45)] inline-flex items-center justify-center w-fit gap-2 hover:gap-3.5 transition-all duration-300 ease-in-out text-white px-6 py-3 rounded-full font-semibold text-sm tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a45ff]"
                >
                  {ctaLabel}
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </TimelineContent>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
