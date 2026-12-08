import { useEffect, useRef, useState } from "react";
import {
  getIsConstrainedDevice,
  getPrefersReducedMotion,
  useElementInView,
} from "../hooks/use-in-view-safe";

const ecosystemNodes = [
  {
    title: "LVORA",
    subtitle: "Healthcare Simplified",
  },
  {
    title: "SPACE",
    subtitle: "Track. Meet. Blend.",
  },
  {
    title: "BEE",
    subtitle: "Businees ecosystem engine",
  },
  {
    title: "SIEME WATCHES",
    subtitle: "Beyond Time. Beyond Health.",
  },
  {
    title: "AUDIO",
    subtitle: "Always connected. Never attached.",
  },
  {
    title: "DRIVE",
    subtitle: "Your car. Now intelligence.",
  },
  {
    title: "SIEME INTELLIGENCE",
    subtitle: "Intelligence, made personal.",
  },
];

const IDLE_SPEED = 0.12;

export default function CircleGallery() {
  const containerRef = useRef(null);
  const angleRef = useRef(-90);
  const velocityRef = useRef(IDLE_SPEED);
  const draggingRef = useRef(false);
  const pausedRef = useRef(false);
  const lastPointerAngleRef = useRef(0);

  const isConstrained = getIsConstrainedDevice();
  const prefersReduced = getPrefersReducedMotion();
  const inView = useElementInView(containerRef, {
    once: false,
    threshold: 0.05,
    disabled: prefersReduced,
  });

  const [angle, setAngle] = useState(-90);
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced || !inView) return;
    if (typeof window !== "undefined" && window.innerWidth < 640) return;

    let rafId = 0;
    let lastTick = 0;
    const minInterval = isConstrained ? 50 : 0;

    const tick = (now) => {
      if (
        !draggingRef.current &&
        !pausedRef.current &&
        now - lastTick >= minInterval
      ) {
        lastTick = now;
        angleRef.current = (angleRef.current + velocityRef.current) % 360;
        velocityRef.current =
          velocityRef.current * 0.96 + IDLE_SPEED * 0.04;
        setAngle(angleRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, isConstrained, prefersReduced]);

  const getPointerAngle = (clientX, clientY) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    setIsDragging(true);
    lastPointerAngleRef.current = getPointerAngle(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const nextPointerAngle = getPointerAngle(e.clientX, e.clientY);
    let delta = nextPointerAngle - lastPointerAngleRef.current;

    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    angleRef.current = (angleRef.current + delta) % 360;
    velocityRef.current = delta;
    lastPointerAngleRef.current = nextPointerAngle;
    setAngle(angleRef.current);
  };

  const handlePointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center select-none">
      {/* Desktop & Tablet Orbital Stage */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        className={`hidden sm:flex relative w-[420px] h-[420px] md:w-[460px] md:h-[460px] xl:w-[510px] xl:h-[510px] touch-none items-center justify-center ${isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
      >
        {/* Ambient teal glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.16)_0%,transparent_70%)]"
        />

        {/* Concentric orbital rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[2%] rounded-full border border-teal-500/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8%] rounded-full border-[1.5px] border-teal-500/25 shadow-[0_0_40px_-10px_rgba(13,148,136,0.22)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[24%] rounded-full border-[1.5px] border-dashed border-teal-500/30"
        />

        {/* Center Hub */}
        <div className="relative z-20 w-[27%] aspect-square rounded-full bg-white flex flex-col items-center justify-center text-center shadow-[0_0_0_12px_rgba(20,200,180,0.10),0_0_0_28px_rgba(20,200,180,0.06),0_24px_60px_-16px_rgba(11,127,134,0.42)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-teal-400/55 animate-core-pulse"
          />
          <span className="text-base md:text-lg xl:text-xl font-extrabold tracking-[0.24em] pl-[0.24em] text-zinc-950">
            SIEME
          </span>
          <span className="mt-1 text-[10px] md:text-[11px] uppercase font-bold tracking-[0.26em] pl-[0.26em] text-teal-700">
            ecosystem
          </span>
        </div>

        {/* Orbiting Ecosystem Nodes */}
        {ecosystemNodes.map((node, index) => {
          const itemAngleDeg = (360 / ecosystemNodes.length) * index + angle;
          const itemAngleRad = (itemAngleDeg * Math.PI) / 180;
          const radiusPct = 42;
          const xPct = 50 + radiusPct * Math.cos(itemAngleRad);
          const yPct = 50 + radiusPct * Math.sin(itemAngleRad);
          const isActive = activeIndex === index;

          return (
            <div
              key={node.title}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                transform: "translate(-50%, -50%)",
              }}
              className={`absolute z-30 min-w-[144px] md:min-w-[160px] max-w-[196px] rounded-2xl px-3.5 py-2.5 text-center transition-colors duration-200 ${
                isConstrained ? "" : "backdrop-blur-xl "
              }${isActive
                ? "bg-teal-50/95 border-[1.5px] border-teal-500 shadow-[0_0_0_5px_rgba(15,163,163,0.12),0_18px_36px_-18px_rgba(14,60,70,0.35)]"
                : "bg-white/95 border-[1.5px] border-teal-500/20 hover:border-teal-500 shadow-[0_18px_36px_-18px_rgba(14,60,70,0.28)]"
                }`}
            >
              <div className="text-[11px] md:text-xs font-extrabold tracking-wide text-zinc-950 leading-tight">
                {node.title}
              </div>
              <div className="mt-1 text-[10px] md:text-[11px] text-teal-700 leading-tight font-semibold">
                {node.subtitle}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Hub + Clean 2-Column Grid */}
      <div className="flex sm:hidden flex-col items-center gap-6 w-full max-w-sm">
        <div className="relative w-32 h-32 rounded-full bg-white flex flex-col items-center justify-center text-center shadow-[0_0_0_10px_rgba(20,200,180,0.10),0_0_0_22px_rgba(20,200,180,0.06),0_20px_45px_-14px_rgba(11,127,134,0.40)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-teal-400/55 animate-core-pulse"
          />
          <span className="text-base font-extrabold tracking-[0.24em] pl-[0.24em] text-zinc-950">
            SIEME
          </span>
          <span className="mt-1 text-[10px] uppercase font-bold tracking-[0.24em] pl-[0.24em] text-teal-700">
            ecosystem
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full">
          {ecosystemNodes.map((node, index) => {
            const isActive = activeIndex === index;
            const isLastOdd =
              index === ecosystemNodes.length - 1 &&
              ecosystemNodes.length % 2 === 1;
            return (
              <button
                key={node.title}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`rounded-2xl px-3 py-3 text-center transition-colors duration-200 ${isLastOdd ? "col-span-2 max-w-[68%] mx-auto w-full" : ""
                  } ${isActive
                    ? "bg-teal-50/95 border-[1.5px] border-teal-500 shadow-[0_0_0_4px_rgba(15,163,163,0.12)]"
                    : "bg-white/95 border-[1.5px] border-teal-500/20 shadow-sm"
                  }`}
              >
                <div className="text-xs font-extrabold tracking-wide text-zinc-950 leading-tight">
                  {node.title}
                </div>
                <div className="mt-1 text-[11px] text-teal-700 leading-tight font-semibold">
                  {node.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
