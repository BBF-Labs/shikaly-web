import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "@/lib/utils"

export interface ProgressSegment {
  value: number
  color?: string
  className?: string
  /** Shown as a native tooltip on hover and read by screen readers — this component has no interactive chart tooltip of its own. */
  label?: string
}

export interface ProgressProps
  extends Omit<
    React.ComponentProps<typeof ProgressPrimitive.Root>,
    "value" | "children"
  > {
  /** A single fill amount — ignored when `segments` is given. */
  value?: number | null
  /**
   * Multiple colored fills laid end to end (e.g. a payment-channel-mix bar) —
   * `value` is unused when this is given. Each segment's `color` sets its
   * background directly (typically a `var(--color-{key})` from a chart
   * `ChartConfig`) since these bars usually need more distinct colors than
   * this component's own single default fill.
   */
  segments?: ProgressSegment[]
}

/**
 * Wraps Base UI's `Progress.Root`/`Track`/`Indicator` (this project's shadcn
 * layer is built on Base UI, not Radix — see `button.tsx`/`select.tsx`).
 * `Progress.Indicator` only ever renders one fill, so a multi-segment bar
 * (`segments`) replaces it with one absolutely-positioned `<span>` per
 * segment instead — `Progress.Root`/`Track` are still real, so the bar keeps
 * native `role="progressbar"` semantics either way.
 */
function Progress({ className, value, segments, max = 100, ...props }: ProgressProps) {
  // Prefix-sum running total (not a `let` cursor reassigned inside `.map()`)
  // so each segment's left offset is the sum of every segment before it —
  // same pattern as `ChartCoverageByZone`'s cumulative sweep, for the same
  // reason (see its doc comment): a mutated loop variable trips the
  // `react-hooks/immutability` lint rule even when confined to one render.
  const cumulative = segments?.reduce<number[]>((acc, segment) => {
    const previous = acc.length > 0 ? acc[acc.length - 1] : 0
    return [...acc, previous + segment.value]
  }, [])

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={segments ? max : (value ?? null)}
      max={max}
      className="relative w-full"
      {...props}
    >
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className={cn(
          "relative h-2 w-full overflow-hidden rounded-full bg-muted",
          className,
        )}
      >
        {segments ? (
          segments.map((segment, index) => (
            <span
              key={index}
              data-slot="progress-segment"
              title={segment.label}
              aria-label={segment.label}
              className={cn("absolute inset-y-0 h-full", segment.className)}
              style={{
                left: `${((index === 0 ? 0 : cumulative![index - 1]) / max) * 100}%`,
                width: `${(segment.value / max) * 100}%`,
                backgroundColor: segment.color,
              }}
            />
          ))
        ) : (
          <ProgressPrimitive.Indicator
            data-slot="progress-indicator"
            className="h-full w-full flex-1 bg-primary transition-all"
            style={{
              transform: `translateX(-${100 - ((value ?? 0) / max) * 100}%)`,
            }}
          />
        )}
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
