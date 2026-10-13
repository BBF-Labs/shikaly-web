import React from "react";
import { cn } from "@/lib/utils";

export interface ShikalyLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  textColor?: string;
  diamondColor?: string;
  variant?: "default" | "inverse" | "monochrome-white" | "monochrome-dark";
  inverse?: boolean;
  priority?: boolean;
  showDiamond?: boolean;
  className?: string;
}

export function ShikalyLogo({
  size = "md",
  textColor,
  diamondColor,
  variant = "default",
  inverse = false,
  showDiamond = true,
  className,
}: ShikalyLogoProps) {
  const sizeMap = {
    sm: { text: "text-lg", diamond: "w-3 h-3" },
    md: { text: "text-2xl", diamond: "w-4 h-4" },
    lg: { text: "text-3xl", diamond: "w-5 h-5" },
    xl: { text: "text-4xl", diamond: "w-6 h-6" },
  }[size];

  const isInverse = Boolean(inverse || variant === "inverse" || variant === "monochrome-white");

  // Resolve colors based on variant/inverse or explicit props
  let resolvedTextColor = textColor;
  let resolvedDiamondColor = diamondColor;

  if (!resolvedTextColor) {
    if (isInverse) {
      resolvedTextColor = "#FFFFFF";
    } else {
      resolvedTextColor = "#141514";
    }
  }

  if (!resolvedDiamondColor) {
    if (isInverse) {
      resolvedDiamondColor = "#FFFFFF";
    } else if (variant === "monochrome-dark") {
      resolvedDiamondColor = "#141514";
    } else {
      resolvedDiamondColor = "#EA580C";
    }
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-extrabold select-none tracking-tight font-sans",
        sizeMap.text,
        className
      )}
      style={{ color: resolvedTextColor }}
    >
      <span>Shikaly</span>
      {showDiamond && (
        <svg
          className={cn(sizeMap.diamond, "shrink-0")}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 0L15.2 8.8L24 12L15.2 15.2L12 24L8.8 15.2L0 12L8.8 8.8L12 0Z"
            fill={resolvedDiamondColor}
          />
        </svg>
      )}
    </span>
  );
}

export default ShikalyLogo;
