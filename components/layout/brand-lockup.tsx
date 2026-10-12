import Image from "next/image";

import { cn } from "@/lib/utils";

const SHIKALY_LOGO_SRC = "/assets/logo/shikaly-landscape.png";
const SHIKALY_ICON_SRC = "/assets/logo/shikaly-icon.png";
const SIZES = {
  sm: {
    logo: "h-8",
  },
  md: {
    logo: "h-10",
  },
  lg: {
    logo: "h-14 md:h-16",
  },
} as const;

export interface BrandLockupProps {
  size?: keyof typeof SIZES;
  inverse?: boolean;
  priority?: boolean;
  /** Show the landscape logo with the Shikaly wordmark instead of the icon alone (the auth pages). */
  wordmark?: boolean;
  className?: string;
}

/**
 * Primary Shikaly brand lockup.
 *
 * Renders the official Shikaly landscape logo (wordmark) or icon mark.
 */
export function BrandLockup({
  size = "md",
  inverse = false,
  priority = false,
  wordmark = false,
  className,
}: BrandLockupProps) {
  const s = SIZES[size];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center",
        className,
      )}
    >
      <Image
        src={wordmark ? SHIKALY_LOGO_SRC : SHIKALY_ICON_SRC}
        alt="Shika.ly"
        width={wordmark ? 600 : 512}
        height={wordmark ? 150 : 512}
        priority={priority}
        className={cn(
          "w-auto shrink-0 object-contain",
          s.logo,
        )}
      />
    </span>
  );
}