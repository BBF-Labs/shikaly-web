import { cn } from "@/lib/utils";

export interface WaterfallStep {
  label: string;
  /** Always positive; `kind` says whether it adds, takes away or is a subtotal. */
  value: number;
  kind: "total" | "minus";
}

export interface WaterfallProps {
  steps: WaterfallStep[];
  format: (value: number) => string;
  className?: string;
}

/** From the first total, through what was taken away, to the last total. Bars sit where they start so the drop reads at a glance. */
export function Waterfall({ steps, format, className }: WaterfallProps) {
  const max = Math.max(...steps.filter((step) => step.kind === "total").map((step) => step.value), 1);
  const starts = steps.reduce<{ running: number; starts: number[] }>(
    (acc, step) => {
      const start = step.kind === "total" ? 0 : acc.running - step.value;
      const running = step.kind === "total" ? step.value : acc.running - step.value;
      return { running, starts: [...acc.starts, start] };
    },
    { running: 0, starts: [] },
  ).starts;
  return (
    <ol className={cn("flex flex-col gap-2", className)}>
      {steps.map((step, index) => {
        const start = starts[index];
        const left = (Math.max(0, start) / max) * 100;
        const width = Math.max(1.5, (step.value / max) * 100);
        const isFinal = index === steps.length - 1;
        return (
          <li key={step.label} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_auto] items-center gap-3">
            <span className="truncate text-[0.9375rem] font-medium">{step.label}</span>
            <span className="relative h-7 overflow-hidden rounded-full bg-(--lp-bg)">
              <span
                className="absolute inset-y-0 rounded-full transition-[width,left] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  background: step.kind === "minus" ? "var(--chart-other)" : isFinal ? "var(--chart-1)" : "var(--lp-ink)",
                  opacity: step.kind === "total" && !isFinal ? 0.8 : 1,
                }}
              />
            </span>
            <span className="text-right text-[0.9375rem] tabular-nums">
              <span className="font-semibold">{step.kind === "minus" ? `−${format(step.value)}` : format(step.value)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
