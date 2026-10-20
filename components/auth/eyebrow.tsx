import { Tag } from "lucide-react";

import { cn } from "@/lib/utils";

/** A small uppercase kicker led by a tag icon ("STEP 1 OF 3"). Colour comes from `className`. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 font-body text-xs font-semibold tracking-wide uppercase",
        className,
      )}
    >
      <Tag className="size-3 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
