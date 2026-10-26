import { cn } from "@/lib/utils";

const TONES = {
  surface: "bg-(--lp-surface) text-(--lp-ink)",
  ember: "bg-(--lp-ember) text-(--lp-ember-ink)",
  green: "bg-(--lp-green) text-(--lp-green-ink)",
  mint: "bg-(--lp-mint) text-(--lp-mint-ink)",
  sand: "bg-(--lp-black) text-(--lp-black-ink)",
} as const;

export interface PanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  tone?: keyof typeof TONES;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  flush?: boolean;
}

export function Panel({ tone = "surface", title, actions, flush = false, className, children, ...props }: PanelProps) {
  return (
    <section className={cn("rounded-[1.25rem]", TONES[tone], !flush && "p-5 sm:p-6", className)} {...props}>
      {(title || actions) && (
        <div className={cn("mb-4 flex flex-wrap items-center justify-between gap-3", flush && "px-5 pt-5 sm:px-6 sm:pt-6")}>
          {title && <h2 className="text-lg font-semibold tracking-tight">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
