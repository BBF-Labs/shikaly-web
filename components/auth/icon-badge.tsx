import { cn } from "@/lib/utils";

/** A soft ember disc around a single icon, heading a centred card. */
export function IconBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-16 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink) [&_svg]:size-7",
        className,
      )}
    >
      {children}
    </span>
  );
}
