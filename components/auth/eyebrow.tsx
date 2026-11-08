import { cn } from "@/lib/utils";

/** A small pill that labels a step or a context ("Step 1 of 3"). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("w-fit rounded-full bg-(--lp-ink) px-4 py-1.5 text-[15px] font-medium text-(--lp-bg)", className)}>
      {children}
    </p>
  );
}
