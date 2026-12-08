"use client";

import * as React from "react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Check,
  Compass,
  Cpu,
  FastForward,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "@/hooks/use-in-view-safe";
import { cn } from "@/lib/utils";

export interface MotionFlowProgressCardConfig {
  label?: string;
  title: string;
  previewTitle: string;
  previewDescription: string;
  progressLabel: string;
  targetPercent?: number;
  bullets: [string, string];
}

export interface MotionFlowMetricPill {
  label: string;
  icon?: ReactNode;
}

export interface MotionFlowMetricsCardConfig {
  label?: string;
  title: string;
  pills: MotionFlowMetricPill[];
  handle: string;
  avatarText?: string;
  avatarSrc?: string;
  statusText: string;
  metricValue: string;
  metricLabel: string;
  bars?: number[];
  bullets: [string, string];
}

export interface MotionFlowTimelineCardConfig {
  label?: string;
  title: string;
  topItem: {
    title: string;
    subtitle: string;
    time: string;
  };
  highlightItem: {
    value: string;
    label: string;
  };
  bottomItem: {
    title: string;
    subtitle: string;
    time: string;
  };
  bullets: [string, string];
}

export interface MotionFlowFeaturesProps {
  id?: string;
  className?: string;
  ariaLabel?: string;
  titleLines?: string[];
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  progressCard?: MotionFlowProgressCardConfig;
  metricsCard?: MotionFlowMetricsCardConfig;
  timelineCard?: MotionFlowTimelineCardConfig;
}

const DEFAULT_PROGRESS_CARD: MotionFlowProgressCardConfig = {
  label: "Render Engine",
  title: "Launch your own 3D renders in seconds",
  previewTitle: "Everyday cinematic magic",
  previewDescription: "Effortless, sharp, and made for high-res",
  progressLabel: "Rendering your scene",
  targetPercent: 60,
  bullets: [
    "Launch branded environments in lightning speeds.",
    "Track rendering progress automatically.",
  ],
};

const DEFAULT_METRICS_CARD: MotionFlowMetricsCardConfig = {
  label: "Asset Manager",
  title: "Manage 3D assets in one place",
  pills: [
    { label: "Blender", icon: <Layers aria-hidden="true" /> },
    { label: "Cinema4D", icon: <Compass aria-hidden="true" /> },
    { label: "Maya", icon: <Cpu aria-hidden="true" /> },
  ],
  handle: "@creative_pro",
  avatarText: "MF",
  statusText: "120 nodes active",
  metricValue: "12.4s",
  metricLabel: "render time",
  bars: [40, 100, 60, 45],
  bullets: [
    "View performance at a glance to spot slow nodes.",
    "Use custom tags and fields to stay organized.",
  ],
};

const DEFAULT_TIMELINE_CARD: MotionFlowTimelineCardConfig = {
  label: "Timelines",
  title: "Launch render queues in minutes",
  topItem: {
    title: "Queue started",
    subtitle: "Frame cache",
    time: "2m ago",
  },
  highlightItem: {
    value: "321.46k",
    label: "Frames rendered",
  },
  bottomItem: {
    title: "Queue finished",
    subtitle: "Final output",
    time: "1m ago",
  },
  bullets: [
    "Use ready-made templates for cinematic shots.",
    "Track frames, compositions all in one place.",
  ],
};

export default function MotionFlowFeatures({
  id,
  className,
  ariaLabel = "Feature grid showcase",
  titleLines = [
    "Creating precision products is hard.",
    "SIEME makes it effortless.",
  ],
  description = "SIEME connects everything that helps you build and scale — unified software, intelligent systems, and connected hardware.",
  ctaLabel = "Start creating",
  ctaHref,
  onCtaClick,
  progressCard = DEFAULT_PROGRESS_CARD,
  metricsCard = DEFAULT_METRICS_CARD,
  timelineCard = DEFAULT_TIMELINE_CARD,
}: MotionFlowFeaturesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isConstrained = getIsConstrainedDevice();
  const prefersReducedMotion = getPrefersReducedMotion();
  const isInView = useElementInView(sectionRef, {
    once: true,
    threshold: 0.1,
    disabled: prefersReducedMotion,
  });

  const targetPercent = Math.max(
    0,
    Math.min(100, progressCard.targetPercent ?? 60)
  );
  const [percent, setPercent] = useState(() =>
    prefersReducedMotion || isConstrained ? targetPercent : 0
  );

  useEffect(() => {
    if (prefersReducedMotion || isConstrained || !isInView) return;

    const start = performance.now() + 1200; // matches the CSS fillBar delay
    const duration = 1500;
    let raf = 0;
    let lastValue = -1;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const p = Math.min(1, elapsed / duration);
      const nextVal = Math.floor(p * targetPercent);
      if (nextVal !== lastValue) {
        lastValue = nextVal;
        setPercent(nextVal);
      }
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isConstrained, isInView, prefersReducedMotion, targetPercent]);

  const isExternalCta = Boolean(ctaHref && /^https?:\/\//i.test(ctaHref));
  const bars = metricsCard.bars?.length ? metricsCard.bars : [40, 100, 60, 45];

  return (
    <>
      <style>{css}</style>
      <section
        id={id}
        ref={sectionRef}
        aria-label={ariaLabel}
        className={cn(
          "mff-wrapper relative z-10 w-full bg-[#ffffff] py-14 md:py-20 scroll-mt-24",
          isConstrained && "mff-constrained",
          className
        )}
      >
        <div
          className={cn("mff-section", isInView && "mff-in-view")}
          style={{ "--mff-progress": `${targetPercent}%` } as React.CSSProperties}
        >
          <div className="mff-header">
            <h2 className="mff-title">
              {titleLines.map((line, i) => (
                <span key={`${line}-${i}`} className="mff-line-wrapper">
                  <span
                    className="mff-line-text"
                    style={{
                      animationDelay: `${i * 0.15}s`,
                      color: i > 0 ? "#0176d3" : undefined,
                    }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            <div className="mff-header-content">
              <p className="mff-desc">{description}</p>
              {ctaHref ? (
                isExternalCta ? (
                  <a
                    href={ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mff-cta"
                  >
                    {ctaLabel}
                  </a>
                ) : (
                  <Link to={ctaHref} className="mff-cta">
                    {ctaLabel}
                  </Link>
                )
              ) : (
                <button type="button" className="mff-cta" onClick={onCtaClick}>
                  {ctaLabel}
                </button>
              )}
            </div>
          </div>

          <div className="mff-grid">
            {/* CARD 1 — Progress / Engine */}
            <article className="mff-card">
              <div className="mff-card-header">
                {progressCard.label ? (
                  <div className="mff-card-label">{progressCard.label}</div>
                ) : null}
                <h3 className="mff-card-title">{progressCard.title}</h3>
              </div>

              <div className="mff-card-visual">
                <div className="mff-c1-mock" aria-hidden="true">
                  <div className="mff-mock-title">{progressCard.previewTitle}</div>
                  <div className="mff-mock-desc">
                    {progressCard.previewDescription}
                  </div>
                  <div className="mff-mock-boxes">
                    <div
                      className="mff-mock-box"
                      style={{ background: "#dbeafe" }}
                    />
                    <div
                      className="mff-mock-box"
                      style={{ background: "#e2e8f0" }}
                    />
                  </div>
                </div>

                <div className="mff-progress-pill">
                  <div className="mff-progress-info">
                    <span>{progressCard.progressLabel}</span>
                    <span className="mff-progress-percent">{percent}%</span>
                  </div>
                  <div className="mff-progress-track">
                    <div className="mff-progress-fill">
                      <div className="mff-progress-thumb" />
                    </div>
                    <div className="mff-progress-dots" aria-hidden="true">
                      <div />
                      <div />
                      <div />
                      <div />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mff-card-footer">
                {progressCard.bullets.map((bullet) => (
                  <CheckItem key={bullet}>{bullet}</CheckItem>
                ))}
              </div>
            </article>

            {/* CARD 2 — Metrics / Unified Platform */}
            <article className="mff-card">
              <div className="mff-card-header">
                {metricsCard.label ? (
                  <div className="mff-card-label">{metricsCard.label}</div>
                ) : null}
                <h3 className="mff-card-title">{metricsCard.title}</h3>
              </div>

              <div className="mff-card-visual">
                <div className="mff-c2-wrap">
                  <div className="mff-social-pills">
                    {metricsCard.pills.map((pill) => (
                      <div key={pill.label} className="mff-s-pill">
                        {pill.icon ?? <Layers aria-hidden="true" />}
                        <span>{pill.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mff-crm">
                    <div className="mff-crm-header">
                      <div className="mff-crm-user">
                        {metricsCard.avatarSrc ? (
                          <img
                            src={metricsCard.avatarSrc}
                            alt=""
                            className="mff-crm-avatar"
                          />
                        ) : (
                          <span
                            className="mff-crm-avatar-badge"
                            aria-hidden="true"
                          >
                            {metricsCard.avatarText ? (
                              <span>{metricsCard.avatarText}</span>
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                          </span>
                        )}
                        <span className="mff-crm-username">
                          {metricsCard.handle}
                        </span>
                      </div>
                      <div className="mff-crm-dots" aria-hidden="true">
                        ...
                      </div>
                    </div>

                    <div className="mff-crm-sub">
                      <Activity
                        aria-hidden="true"
                        style={{ width: 13, height: 13, strokeWidth: 2 }}
                      />
                      <span>{metricsCard.statusText}</span>
                    </div>

                    <div className="mff-crm-stats">
                      <div className="mff-rate">
                        <span className="mff-rate-value">
                          {metricsCard.metricValue}
                        </span>
                        <span className="mff-rate-label">
                          {metricsCard.metricLabel}
                        </span>
                      </div>
                      <div className="mff-bars" aria-hidden="true">
                        {bars.map((height, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              "mff-bar",
                              idx === 1 && "mff-bar-active"
                            )}
                            style={{ height: `${height}%` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mff-card-footer">
                {metricsCard.bullets.map((bullet) => (
                  <CheckItem key={bullet}>{bullet}</CheckItem>
                ))}
              </div>
            </article>

            {/* CARD 3 — Timeline / Queues */}
            <article className="mff-card">
              <div className="mff-card-header">
                {timelineCard.label ? (
                  <div className="mff-card-label">{timelineCard.label}</div>
                ) : null}
                <h3 className="mff-card-title">{timelineCard.title}</h3>
              </div>

              <div className="mff-card-visual">
                <div className="mff-c3-wrap">
                  <div className="mff-camp mff-offset-left">
                    <div className="mff-camp-icon mff-orange" aria-hidden="true">
                      <FastForward />
                    </div>
                    <div className="mff-camp-text">
                      <span>{timelineCard.topItem.title}</span>
                      <small>{timelineCard.topItem.subtitle}</small>
                    </div>
                    <span className="mff-camp-time">
                      {timelineCard.topItem.time}
                    </span>
                  </div>

                  <div className="mff-camp mff-purple">
                    <span>{timelineCard.highlightItem.value}</span>
                    <small>{timelineCard.highlightItem.label}</small>
                  </div>

                  <div className="mff-camp mff-offset-right">
                    <div className="mff-camp-icon mff-green" aria-hidden="true">
                      <FastForward />
                    </div>
                    <div className="mff-camp-text">
                      <span>{timelineCard.bottomItem.title}</span>
                      <small>{timelineCard.bottomItem.subtitle}</small>
                    </div>
                    <span className="mff-camp-time">
                      {timelineCard.bottomItem.time}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mff-card-footer">
                {timelineCard.bullets.map((bullet) => (
                  <CheckItem key={bullet}>{bullet}</CheckItem>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

function CheckItem({ children }: { children: ReactNode }) {
  return (
    <div className="mff-check">
      <Check aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

const css = `
.mff-section {
  width: 100%;
  max-width: 1240px;
  padding: 24px;
  margin: 0 auto;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #000;
  box-sizing: border-box;
}

@keyframes mffMaskUp {
  0%   { transform: translateY(120%) rotate(2deg); opacity: 0; transform-origin: left bottom; }
  100% { transform: translateY(0)    rotate(0);    opacity: 1; transform-origin: left bottom; }
}
@keyframes mffFadeUp {
  0%   { transform: translateY(30px); opacity: 0; }
  100% { transform: translateY(0);    opacity: 1; }
}
@keyframes mffFillBar {
  0%   { width: 0%; }
  100% { width: var(--mff-progress, 60%); }
}
@keyframes mffPulse {
  0%   { box-shadow: 0 0 0 0 rgba(10,69,255,0.4); }
  100% { box-shadow: 0 0 0 8px rgba(10,69,255,0); }
}

.mff-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 40px;
  gap: 40px;
}

.mff-title {
  flex: 1.2;
  font-family: var(--font-sans);
  font-size: 46px;
  font-weight: 600;
  line-height: 1.06;
  letter-spacing: -0.032em;
  color: #111111;
  margin: 0;
}
.mff-line-wrapper {
  overflow: hidden;
  display: block;
  width: 100%;
  padding-bottom: 5px;
  margin-bottom: -5px;
}
.mff-line-text {
  display: block;
  transform: translateY(120%);
  opacity: 0;
}
.mff-in-view .mff-line-text {
  animation: mffMaskUp 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.mff-header-content {
  flex: 1;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  margin-top: 8px;
}
.mff-desc, .mff-cta, .mff-card {
  opacity: 0;
}
.mff-in-view .mff-desc,
.mff-in-view .mff-cta,
.mff-in-view .mff-card {
  animation: mffFadeUp 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.mff-desc {
  animation-delay: 0.3s;
  font-size: 13px;
  color: #52525B;
  line-height: 1.5;
  margin: 0;
}
.mff-cta {
  animation-delay: 0.4s;
  background: #0a45ff;
  color: #FFF;
  padding: 12px 26px;
  border-radius: 9999px;
  font-weight: 600;
  font-size: 14px;
  border: none;
  cursor: pointer;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  box-shadow: 0 10px 24px -8px rgba(10, 69, 255, 0.45);
  transition: transform 0.2s, background 0.2s;
}
.mff-cta:hover { background: #0035db; transform: translateY(-1px); }
.mff-cta:focus-visible { outline: 2px solid #0a45ff; outline-offset: 2px; }

.mff-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.mff-card:nth-child(1) { animation-delay: 0.5s; }
.mff-card:nth-child(2) { animation-delay: 0.6s; }
.mff-card:nth-child(3) { animation-delay: 0.7s; }

.mff-card {
  background: #f8faff;
  border: 1px solid #e4e4e7;
  border-radius: 24px;
  padding: 24px 24px 32px 24px;
  display: flex;
  flex-direction: column;
  min-height: 440px;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.mff-card:hover {
  border-color: rgba(10, 69, 255, 0.35);
  box-shadow: 0 18px 40px -20px rgba(10, 69, 255, 0.14);
}
.mff-card-header { margin-bottom: 20px; z-index: 2; }
.mff-card-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  color: #0176d3;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  margin-bottom: 12px;
}
.mff-card-title {
  font-family: var(--font-sans);
  font-size: 20px;
  font-weight: 600;
  color: #111111;
  line-height: 1.28;
  letter-spacing: -0.025em;
  margin: 0;
}
.mff-card-visual {
  flex: 1;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;
  margin: 8px 0 16px;
}
.mff-card-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 2;
}
.mff-check {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 13px;
  color: #3F3F46;
  line-height: 1.4;
}
.mff-check svg {
  width: 14px;
  height: 14px;
  stroke: #0a45ff;
  margin-top: 2px;
  flex-shrink: 0;
  stroke-width: 2.5;
}

/* Card 1 */
.mff-c1-mock {
  position: absolute;
  top: 10%;
  width: 200px;
  height: 200px;
  background: #FFF;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.04);
  padding: 20px;
  opacity: 0.6;
  filter: blur(2px);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transform: scale(0.95);
  box-sizing: border-box;
}
.mff-constrained .mff-c1-mock {
  filter: none;
}
.mff-mock-title { font-size: 14px; font-weight: 600; color: #333; text-align: center; margin-bottom: 8px; }
.mff-mock-desc  { font-size: 10px; color: #63636B; text-align: center; line-height: 1.4; }
.mff-mock-boxes { display: flex; gap: 8px; margin-top: 10px; }
.mff-mock-box   { flex: 1; height: 80px; background: #EEE; border-radius: 8px; }

.mff-progress-pill {
  position: relative;
  background: #FFF;
  border-radius: 16px;
  padding: 20px 24px;
  width: 110%;
  box-shadow: 0 16px 40px rgba(0,0,0,0.08);
  z-index: 3;
  box-sizing: border-box;
}
.mff-progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 16px;
  color: #111;
}
.mff-progress-info span:last-child { color: #63636B; }
.mff-progress-track {
  background: #eef3ff;
  height: 16px;
  border-radius: 8px;
  position: relative;
  display: flex;
  align-items: center;
}
.mff-progress-fill {
  background: linear-gradient(90deg, #0a45ff, #0176d3);
  height: 100%;
  border-radius: 8px;
  width: 0%;
  position: relative;
  box-shadow: 0 6px 16px rgba(10,69,255,0.32);
}
.mff-in-view .mff-progress-fill {
  animation: mffFillBar 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: 1.2s;
}
.mff-progress-thumb {
  width: 10px;
  height: 10px;
  background: #FFF;
  border-radius: 50%;
  position: absolute;
  right: 3px;
  top: 50%;
  transform: translateY(-50%);
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  animation: mffPulse 1.5s infinite;
}
.mff-progress-dots {
  position: absolute;
  right: 12px;
  display: flex;
  gap: 4px;
}
.mff-progress-dots div { width: 4px; height: 4px; background: #D1D1D6; border-radius: 50%; }

/* Card 2 */
.mff-c2-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
}
.mff-social-pills { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.mff-s-pill {
  background: #FFF;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 500;
  color: #27272A;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.03);
}
.mff-s-pill svg { width: 12px; height: 12px; }

.mff-crm {
  background: #FFF;
  border-radius: 16px;
  padding: 24px;
  width: 100%;
  box-shadow: 0 16px 40px rgba(0,0,0,0.06);
  box-sizing: border-box;
}
.mff-crm-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.mff-crm-user   { display: flex; align-items: center; gap: 10px; }
.mff-crm-avatar { width: 28px; height: 28px; border-radius: 50%; background: #F0F0F0; object-fit: cover; }
.mff-crm-avatar-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #0a45ff;
  color: #FFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  flex-shrink: 0;
}
.mff-crm-username { font-size: 13px; font-weight: 500; color: #111; }
.mff-crm-dots {
  color: #A1A1AA;
  letter-spacing: 2px;
  font-weight: bold;
  margin-top: -8px;
}
.mff-crm-sub {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #63636B;
  margin-bottom: 24px;
  padding-left: 38px;
  margin-top: -16px;
}
.mff-crm-stats { display: flex; justify-content: space-between; align-items: flex-end; }
.mff-rate { display: flex; flex-direction: column; }
.mff-rate-value {
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #111;
  line-height: 1;
  margin-bottom: 4px;
}
.mff-rate-label { font-size: 11px; color: #63636B; }

.mff-bars { display: flex; align-items: flex-end; gap: 8px; height: 48px; }
.mff-bar  { width: 16px; background: #dbeafe; border-radius: 8px; }
.mff-bar-active { background: #0a45ff; }

/* Card 3 */
.mff-c3-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  align-items: center;
}
.mff-camp {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-radius: 12px;
  box-shadow: 0 12px 24px rgba(0,0,0,0.05);
  background: #FFF;
  width: 90%;
  position: relative;
  box-sizing: border-box;
}
.mff-offset-left  { transform: translateX(-10%); }
.mff-offset-right { transform: translateX(10%); width: 85%; }
.mff-camp-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  flex-shrink: 0;
}
.mff-orange { background: #eff6ff; color: #0176d3; }
.mff-green  { background: #dbeafe; color: #0a45ff; }
.mff-camp-icon svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2; }

.mff-camp-text { display: flex; flex-direction: column; gap: 2px; }
.mff-camp-text span  { font-size: 12px; font-weight: 500; color: #111; }
.mff-camp-text small { font-size: 10px; color: #63636B; }
.mff-camp-time {
  margin-left: auto;
  font-size: 10px;
  color: #63636B;
}

.mff-purple {
  background: linear-gradient(135deg, #040a26 0%, #0a45ff 100%);
  color: #FFF;
  box-shadow: 0 12px 24px rgba(10,69,255,0.24);
  justify-content: center;
  gap: 8px;
  padding: 14px 16px;
}
.mff-purple span  { font-size: 13px; font-weight: 600; }
.mff-purple small { font-size: 13px; color: rgba(255,255,255,0.92); }

/* Responsive */
@media (max-width: 1023px) {
  .mff-grid { grid-template-columns: repeat(2, 1fr); }
  .mff-card:nth-child(3) { grid-column: 1 / -1; }
  .mff-header { flex-direction: column; gap: 24px; }
  .mff-title { font-size: 40px; }
}
@media (max-width: 640px) {
  .mff-section { padding: 20px 16px; }
  .mff-title { font-size: 32px; letter-spacing: -0.02em; }
  .mff-grid { grid-template-columns: 1fr; }
  .mff-card:nth-child(3) { grid-column: auto; }
  .mff-card { min-height: 380px; }
  .mff-progress-pill { width: 100%; }
  .mff-offset-left, .mff-offset-right { transform: none; width: 100%; }
  .mff-card-title { font-size: 18px; }
  .mff-check { font-size: 12px; }
}

@media (prefers-reduced-motion: reduce) {
  .mff-line-text, .mff-desc, .mff-cta, .mff-card {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
  .mff-progress-fill {
    animation: none !important;
    width: var(--mff-progress, 60%) !important;
  }
  .mff-progress-thumb { animation: none !important; }
}
`;
