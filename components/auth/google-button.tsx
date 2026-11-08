"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Google's four-colour "G". */
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 shrink-0">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

/** "Continue with Google": prevents pre-readiness clicks/race conditions with a disabled loading state until initialized. */
export function GoogleButton({
  href,
  className,
  label = "Continue with Google",
}: {
  href: string;
  className?: string;
  label?: string;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const base =
    "lp-btn flex h-14 w-full items-center justify-center gap-3 rounded-full bg-(--lp-raise) text-[18px] font-medium text-(--lp-ink) outline-none hover:bg-(--lp-surface) focus-visible:ring-2 focus-visible:ring-(--lp-ink)";

  if (!ready) {
    return (
      <span aria-disabled="true" className={cn(base, "cursor-not-allowed opacity-60", className)}>
        <GoogleMark />
        {label}
      </span>
    );
  }

  return (
    <Link href={href} className={cn(base, className)}>
      <GoogleMark />
      {label}
    </Link>
  );
}
