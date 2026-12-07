import { useId } from "react";
import { SIEME_LETTER_GROUPS } from "../lib/sieme-logo-paths";

export default function SiemeLogo({ className = "h-7 w-auto" }) {
  const filterId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg
      viewBox="140 0 1045 185"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="SIEME"
      className={className}
    >
      <g filter={`url(#sieme_logo_filter_${filterId})`}>
        {SIEME_LETTER_GROUPS.flatMap((group) =>
          group.paths.map((seg, idx) => (
            <path
              key={`${group.letter}-${idx}`}
              d={seg.d}
              fill="#7D7D7D"
              strokeWidth="3.4"
              strokeLinejoin="round"
              stroke={seg.stroke}
            />
          ))
        )}
      </g>
      <defs>
        <filter
          id={`sieme_logo_filter_${filterId}`}
          x="139"
          y="0"
          width="1044"
          height="185"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          />
          <feGaussianBlur
            stdDeviation="1.5"
            result="effect1_foregroundBlur_sieme"
          />
        </filter>
      </defs>
    </svg>
  );
}
