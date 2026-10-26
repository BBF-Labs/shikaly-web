import { cn } from "@/lib/utils";

export interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  className?: string;
  label?: string;
}

/** A word-sized trend line: 2px stroke, a dot on the latest value, no axes. */
export function Sparkline({ values, width = 96, height = 32, className, label }: SparklineProps) {
  if (values.length < 2 || values.every((value) => value === values[0])) {
    return <span aria-hidden="true" className={cn("block h-0.5 rounded-full bg-current opacity-30", className)} style={{ width }} />;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = 4;
  const x = (index: number) => pad + (index / (values.length - 1)) * (width - pad * 2);
  const y = (value: number) => height - pad - ((value - min) / (max - min || 1)) * (height - pad * 2);
  const path = values.map((value, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join("");
  const last = values.length - 1;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={cn("shrink-0 overflow-visible", className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      <circle cx={x(last)} cy={y(values[last])} r={3.5} fill="currentColor" />
    </svg>
  );
}
