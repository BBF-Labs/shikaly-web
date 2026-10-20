import React from "react";

import { LOGOS } from "@/lib/assets";
import { cn } from "@/lib/utils";

export interface ShikalyLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  /** Overrides the wordmark colour. */
  textColor?: string;
  inverse?: boolean;
  /** Hide the cowrie mark and show the wordmark alone. */
  showMark?: boolean;
  className?: string;
}

const SIZES = {
  sm: { text: "text-xl", mark: "h-6" },
  md: { text: "text-2xl", mark: "h-8" },
  lg: { text: "text-3xl", mark: "h-10" },
  xl: { text: "text-4xl", mark: "h-12" },
} as const;

const FOREST = "#0B3E26";
const CREAM = "#FAF7F2";

/** The Shikaly logo: the cowrie-and-kente mark with the lowercase wordmark in the web's display font. */
export function ShikalyLogo({
  size = "md",
  textColor,
  inverse = false,
  showMark = true,
  className,
}: ShikalyLogoProps) {
  const sizes = SIZES[size];

  return (
    <span
      className={cn(
        "inline-flex select-none items-center gap-1.5 font-extrabold tracking-tight",
        sizes.text,
        className,
      )}
      style={{
        color: textColor ?? (inverse ? CREAM : FOREST),
        fontFamily: "var(--font-bricolage), 'Bricolage Grotesque', sans-serif",
      }}
    >
      {showMark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={inverse ? LOGOS.COWRIE_WHITE : LOGOS.COWRIE}
          alt=""
          aria-hidden="true"
          className={cn(sizes.mark, "w-auto shrink-0")}
        />
      )}
      <span className="leading-none">shikaly</span>
    </span>
  );
}

export default ShikalyLogo;
