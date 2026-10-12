import type { LucideProps } from "lucide-react";
import { forwardRef } from "react";

/** Ghana cedi mark in an outlined coin, sized and colored like the Lucide icon set. */
export const CediCircleIcon = forwardRef<SVGSVGElement, LucideProps>(
  function CediCircleIcon({ size = 24, strokeWidth = 2, ...props }, ref) {
    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        <circle cx="12" cy="12" r="9" />
        <text
          x="12"
          y="12.5"
          fill="currentColor"
          stroke="none"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="13"
          fontWeight="700"
        >
          ₵
        </text>
      </svg>
    );
  },
);
