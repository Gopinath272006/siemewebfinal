import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export function RippleButton({
  children,
  className = "",
  rippleColor = "#ADD8E6",
  duration = 600,
  to = null,
  href = null,
  onClick,
  ...props
}) {
  const [ripples, setRipples] = useState([]);

  const createRipple = (event) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX ? event.clientX - rect.left - size / 2 : rect.width / 2 - size / 2;
    const y = event.clientY ? event.clientY - rect.top - size / 2 : rect.height / 2 - size / 2;
    setRipples((prev) => [...prev, { x, y, size, key: Date.now() + Math.random() }]);
  };

  useEffect(() => {
    if (ripples.length === 0) return;
    const timer = setTimeout(() => setRipples([]), duration);
    return () => clearTimeout(timer);
  }, [ripples, duration]);

  const handleClick = (e) => {
    createRipple(e);
    onClick?.(e);
  };

  const rippleLayer = (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {ripples.map((r) => (
        <span
          key={r.key}
          style={{
            width: `${r.size}px`,
            height: `${r.size}px`,
            top: `${r.y}px`,
            left: `${r.x}px`,
            backgroundColor: rippleColor,
          }}
          className="absolute rounded-full animate-rippling"
        />
      ))}
    </span>
  );

  const combinedClass = `relative overflow-hidden ${className}`;

  if (to) {
    return (
      <Link to={to} onClick={handleClick} className={combinedClass} {...props}>
        <span className="relative z-10 inline-flex items-center justify-center gap-1.5">{children}</span>
        {rippleLayer}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={handleClick} className={combinedClass} {...props}>
        <span className="relative z-10 inline-flex items-center justify-center gap-1.5">{children}</span>
        {rippleLayer}
      </a>
    );
  }

  return (
    <button type={props.type || "button"} onClick={handleClick} className={combinedClass} {...props}>
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">{children}</span>
      {rippleLayer}
    </button>
  );
}
