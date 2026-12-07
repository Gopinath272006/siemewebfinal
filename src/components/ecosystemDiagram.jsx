import { useState } from "react";

const nodes = [
  {
    id: "bee",
    title: "BEE",
    subtitle: "Enterprise ERP Platform",
    positionClass: "top-2 left-1/2 -translate-x-1/2",
    line: { x1: 200, y1: 200, x2: 200, y2: 64 },
  },
  {
    id: "space",
    title: "SPACE",
    subtitle: "Workspace and Meeting",
    positionClass: "right-0 top-1/2 -translate-y-1/2",
    line: { x1: 200, y1: 200, x2: 336, y2: 200 },
  },
  {
    id: "lvora",
    title: "LVORA",
    subtitle: "Clinical Management Software",
    positionClass: "bottom-2 left-1/2 -translate-x-1/2",
    line: { x1: 200, y1: 200, x2: 200, y2: 336 },
  },
  {
    id: "retail",
    title: "INTELLIGENT CONSUMER PRODUCTS",
    subtitle: "Product development for Customer",
    positionClass: "left-0 top-1/2 -translate-y-1/2",
    line: { x1: 200, y1: 200, x2: 64, y2: 200 },
  },
];

export default function EcosystemDiagram() {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <div className="relative w-full max-w-[440px] h-[380px] sm:h-[440px] mx-auto flex items-center justify-center select-none">
      {/* Soft concentric ecosystem rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[220px] h-[220px] sm:w-[270px] sm:h-[270px] rounded-full border border-teal-500/25 animate-[spin_36s_linear_infinite]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[290px] h-[290px] sm:w-[350px] sm:h-[350px] rounded-full border border-dashed border-blue-900/30 animate-[spin_50s_linear_infinite_reverse]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[340px] h-[340px] sm:w-[410px] sm:h-[410px] rounded-full border border-slate-200/90"
      />

      {/* SVG Connecting Lines */}
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      >
        <defs>
          <filter id="teal-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {nodes.map((node) => {
          const isGlowing = hoveredId === node.id;
          return (
            <line
              key={node.id}
              x1={node.line.x1}
              y1={node.line.y1}
              x2={node.line.x2}
              y2={node.line.y2}
              stroke={isGlowing ? "#0d9488" : "#5eead4"}
              strokeWidth={isGlowing ? "2.5" : "1.5"}
              strokeDasharray={isGlowing ? "none" : "4 4"}
              filter={isGlowing ? "url(#teal-glow)" : undefined}
              className="transition-all duration-300"
            />
          );
        })}
      </svg>

      {/* Center Circle: SIEME ECOSYSTEM */}
      <div className="relative z-20 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-teal-500/15 animate-pulse"
        />
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white border-2 border-blue-950 shadow-[0_10px_32px_-6px_rgba(13,148,136,0.4)] flex flex-col items-center justify-center text-center">
          <span className="text-sm sm:text-base font-bold tracking-[0.2em] text-blue-950">
            SIEME
          </span>
          <span className="mt-0.5 text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-teal-600 font-semibold">
            ECOSYSTEM
          </span>
        </div>
      </div>

      {/* 4 Connected Platform Cards */}
      {nodes.map((node) => {
        const isHovered = hoveredId === node.id;
        return (
          <div
            key={node.id}
            onMouseEnter={() => setHoveredId(node.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={`absolute z-30 ${node.positionClass} w-36 sm:w-44 rounded-2xl bg-white border px-3.5 py-2.5 sm:px-4 sm:py-3 text-center transition-all duration-300 cursor-default ${isHovered
                ? "-translate-y-1 border-teal-500 shadow-[0_14px_32px_-10px_rgba(13,148,136,0.38)]"
                : "border-slate-200 shadow-sm hover:-translate-y-1"
              }`}
          >
            <div className="text-[11px] sm:text-xs font-bold tracking-wider text-blue-950">
              {node.title}
            </div>
            <div className="mt-0.5 text-[10px] sm:text-[11px] text-teal-600 leading-snug font-medium">
              {node.subtitle}
            </div>
          </div>
        );
      })}
    </div>
  );
}
