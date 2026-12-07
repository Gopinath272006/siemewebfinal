"use client";

import * as React from "react";
import { Building2, Compass, Cpu } from "lucide-react";
import MotionFlowFeatures, {
  type MotionFlowMetricsCardConfig,
  type MotionFlowProgressCardConfig,
  type MotionFlowTimelineCardConfig,
} from "@/components/ui/cue-motionflow-feature-grid-showcase";

export interface FeatureSectionsProps {
  id?: string;
  className?: string;
  titleLines?: string[];
  sectionSubtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  progressCard?: MotionFlowProgressCardConfig;
  metricsCard?: MotionFlowMetricsCardConfig;
  timelineCard?: MotionFlowTimelineCardConfig;
}

const SIEME_TITLE_LINES = [
  "Built Around One Standard",
  "Intelligence, refined for everyone.",
];

const SIEME_SUBTITLE =
  "Everything we create unites thoughtful industrial design with dependable intelligence — across LVORA, SPACE, BEE, and connected hardware.";

const SIEME_PROGRESS_CARD: MotionFlowProgressCardConfig = {
  label: "OUR VISION",
  title: "Premium Without Pretension.",
  previewTitle: "Everyday intelligent luxury",
  previewDescription: "Effortless, refined, and built for real ownership",
  progressLabel: "Calibrating flagship suite",
  targetPercent: 60,
  bullets: [
    "Make world-class intelligence accessible without enterprise bloat.",
    "Redefine affordable premium with clarity and precision.",
  ],
};

const SIEME_METRICS_CARD: MotionFlowMetricsCardConfig = {
  label: "OUR PROMISE",
  title: "Innovation Without Complexity.",
  pills: [
    { label: "LVORA", icon: <Building2 aria-hidden="true" /> },
    { label: "SPACE", icon: <Compass aria-hidden="true" /> },
    { label: "BEE", icon: <Cpu aria-hidden="true" /> },
  ],
  handle: "@sieme_core",
  avatarText: "SI",
  statusText: "3 unified platforms",
  metricValue: "12.4ms",
  metricLabel: "sync latency",
  bars: [40, 100, 60, 45],
  bullets: [
    "Transform engineering precision into effortless daily flow.",
    "Track ecosystem speed and node health at a glance.",
  ],
};

const SIEME_TIMELINE_CARD: MotionFlowTimelineCardConfig = {
  label: "THE SIEME STANDARD",
  title: "Luxury Without Limits.",
  topItem: {
    title: "Software & AI suite",
    subtitle: "LVORA · SPACE · BEE",
    time: "Active",
  },
  highlightItem: {
    value: "4",
    label: "Flagship divisions",
  },
  bottomItem: {
    title: "Smart hardware",
    subtitle: "Watch · Audio · Drive",
    time: "Synced",
  },
  bullets: [
    "Unite immersive software with precision consumer hardware.",
    "Engineered to perform flawlessly and endure beautifully.",
  ],
};

export function FeatureSections({
  id,
  className,
  titleLines = SIEME_TITLE_LINES,
  sectionSubtitle = SIEME_SUBTITLE,
  ctaLabel = "Explore the ecosystem",
  ctaHref = "/products",
  progressCard = SIEME_PROGRESS_CARD,
  metricsCard = SIEME_METRICS_CARD,
  timelineCard = SIEME_TIMELINE_CARD,
}: FeatureSectionsProps) {
  return (
    <MotionFlowFeatures
      id={id}
      className={className}
      ariaLabel="Built Around One Standard — SIEME Principles"
      titleLines={titleLines}
      description={sectionSubtitle}
      ctaLabel={ctaLabel}
      ctaHref={ctaHref}
      progressCard={progressCard}
      metricsCard={metricsCard}
      timelineCard={timelineCard}
    />
  );
}

export default FeatureSections;
