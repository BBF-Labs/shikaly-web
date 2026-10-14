import { cn } from "@/lib/utils";

import { SparkleIcon } from "./sparkle-icon";

/** A small uppercase kicker led by the sparkle ("✦ STEP 1 OF 3"). Colour comes from `className`. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 font-body text-xs font-semibold tracking-wide uppercase",
        className,
      )}
    >
      <SparkleIcon className="size-3" />
      {children}
    </p>
  );
}
