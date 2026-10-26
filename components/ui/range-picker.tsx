"use client";

import { useMemo } from "react";

import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import { COMPACT_DATE_PRESETS, formatDayISO, presetDateRange } from "@/lib";
import { cn } from "@/lib/utils";

export interface RangePickerProps {
  value: DateRangeValue;
  onChange: (range: DateRangeValue | undefined) => void;
  /** The preset key that was picked, for callers that send it to the server. */
  onPresetSelect?: (preset: string) => void;
  className?: string;
}

/** Four quick ranges and a Custom calendar: the whole date control for the home and reports. */
export function RangePicker({ value, onChange, onPresetSelect, className }: RangePickerProps) {
  const activePreset = useMemo(() => {
    for (const preset of COMPACT_DATE_PRESETS) {
      const range = presetDateRange(preset.value);
      if (range.date_from === value.from && range.date_to === value.to) return preset.value;
    }
    return null;
  }, [value.from, value.to]);

  return (
    <div role="group" aria-label="Date range" className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {COMPACT_DATE_PRESETS.map((preset) => {
        const selected = preset.value === activePreset;
        return (
          <button
            key={preset.value}
            type="button"
            aria-pressed={selected}
            onClick={() => {
              const range = presetDateRange(preset.value);
              onChange({ from: range.date_from, to: range.date_to });
              onPresetSelect?.(preset.value);
            }}
            className={cn(
              "h-10 cursor-pointer rounded-full px-4 text-sm font-medium outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
              selected ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
            )}
          >
            {preset.label}
          </button>
        );
      })}
      <DatePicker
        mode="range"
        size="sm"
        presets={false}
        value={activePreset === null ? value : undefined}
        maxDate={formatDayISO(new Date())}
        placeholder="Custom"
        onChange={(next) => onChange(typeof next === "object" ? next : undefined)}
        className={cn(activePreset === null && value.from ? "bg-(--lp-ink) text-(--lp-bg) hover:bg-(--lp-ink)" : "")}
      />
    </div>
  );
}
