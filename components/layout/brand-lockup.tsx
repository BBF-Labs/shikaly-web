import React from "react";
import Link from "next/link";
import { ShikalyLogo, ShikalyLogoProps } from "@/components/brand/shikaly-logo";
import { cn } from "@/lib/utils";

export interface BrandLockupProps extends ShikalyLogoProps {
  href?: string;
  wrapperClassName?: string;
}

export function BrandLockup({
  href = "/",
  wrapperClassName,
  ...props
}: BrandLockupProps) {
  const logo = <ShikalyLogo {...props} />;

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "inline-flex items-center transition-opacity hover:opacity-90 active:scale-[0.98]",
          wrapperClassName,
        )}
      >
        {logo}
      </Link>
    );
  }

  return logo;
}

export default BrandLockup;
