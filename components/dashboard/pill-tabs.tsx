import { cn } from "@/lib/utils";

export const TAB_STRIP = "flex w-fit max-w-full flex-wrap gap-1 self-start rounded-[1.5rem] bg-(--lp-surface) p-1";
export const TAB_BUTTON =
  "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30";
export const TAB_ON = "bg-(--lp-ink) text-(--lp-bg) [&_svg]:text-(--lp-bg)";
export const TAB_OFF = "text-(--lp-ink) hover:bg-(--lp-raise)";

export interface PillTabsProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: React.ReactNode }[];
  className?: string;
}

export function PillTabs<T extends string>({ label, value, onChange, options, className }: PillTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex gap-1 rounded-full bg-(--lp-surface) p-1", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-9 cursor-pointer rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
            option.value === value ? "bg-(--lp-ink) text-(--lp-bg)" : "text-(--lp-ink) hover:bg-(--lp-raise)",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
