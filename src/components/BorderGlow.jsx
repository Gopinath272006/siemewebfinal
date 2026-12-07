import { useEffect, useRef, useState } from "react";

export default function BorderGlow({
  children,
  className = "",
  edgeSensitivity = 30,
  glowColor = "173 80 40",
  backgroundColor = "rgba(255, 255, 255, 0.88)",
  borderRadius = 24,
  glowRadius = 40,
  glowIntensity = 1,
  coneSpread = 25,
  animated = false,
  colors = ["#0d9488", "#06b6d4", "#1e3a8a"],
}) {
  const cardRef = useRef(null);
  const [pointer, setPointer] = useState({
    x: 50,
    y: 50,
    px: 0,
    py: 0,
    angle: 0,
    edgeOpacity: 0,
    active: false,
  });

  useEffect(() => {
    if (!animated) return;
    let rafId;
    let currentAngle = 0;

    const tick = () => {
      currentAngle = (currentAngle + 0.6) % 360;
      setPointer((prev) => ({
        ...prev,
        angle: currentAngle,
        edgeOpacity: Math.max(prev.edgeOpacity, 0.75),
      }));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [animated]);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const xPct = (px / rect.width) * 100;
    const yPct = (py / rect.height) * 100;

    const distToEdge = Math.min(px, rect.width - px, py, rect.height - py);
    const maxEdgeDist = Math.max(edgeSensitivity * 2.2, 48);
    const closeness = Math.max(0, Math.min(1, 1 - distToEdge / maxEdgeDist));
    const opacity = Math.max(0.45, closeness) * glowIntensity;

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const deg = (Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90;

    setPointer({
      x: xPct,
      y: yPct,
      px,
      py,
      angle: deg,
      edgeOpacity: Math.min(1, opacity),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setPointer((prev) => ({
      ...prev,
      edgeOpacity: animated ? 0.6 : 0,
      active: false,
    }));
  };

  const colorStops =
    colors.length >= 2
      ? colors.join(", ")
      : `${colors[0] || "#0d9488"}, #06b6d4`;

  const conicMask = `conic-gradient(from ${
    pointer.angle - coneSpread
  }deg at ${pointer.x}% ${pointer.y}%, transparent 0deg, ${colorStops}, transparent ${
    coneSpread * 2.6
  }deg)`;

  const ringMaskStyle = {
    borderRadius: `${borderRadius}px`,
    padding: "1.5px",
    WebkitMask:
      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
    WebkitMaskComposite: "xor",
    maskComposite: "exclude",
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        borderRadius: `${borderRadius}px`,
        backgroundColor,
      }}
      className={`relative overflow-hidden shadow-[0_8px_30px_-14px_rgba(24,24,27,0.1)] transition-[transform,box-shadow] duration-300 ease-out hover:shadow-[0_16px_40px_-14px_rgba(15,23,42,0.16)] ${className}`}
    >
      {/* Single base border ring sharing exact borderRadius and bounds */}
      <div
        aria-hidden="true"
        style={{
          ...ringMaskStyle,
          background: "rgba(228, 228, 231, 0.85)",
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Cursor-tracked cyan/teal border glow on the exact same ring bounds */}
      <div
        aria-hidden="true"
        style={{
          ...ringMaskStyle,
          background: conicMask,
          opacity: pointer.edgeOpacity,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out"
      />

      {/* Soft real-time radial spotlight following cursor */}
      <div
        aria-hidden="true"
        style={{
          opacity: pointer.active ? 1 : 0,
          background: `radial-gradient(${glowRadius * 6.5}px circle at ${pointer.px}px ${pointer.py}px, rgba(13, 148, 136, 0.13), rgba(6, 182, 212, 0.06) 40%, transparent 72%), radial-gradient(${glowRadius * 3}px circle at ${pointer.x}% ${pointer.y}%, hsl(${glowColor} / 0.08), transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out"
      />

      <div className="relative z-10 min-w-0">{children}</div>
    </div>
  );
}
