"use client";

import { Check, Laptop, Moon, Sun } from "lucide-react";

import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export interface ThemeModeSelectorProps {
  className?: string;
}

export function ThemeModeSelector({ className }: ThemeModeSelectorProps) {
  const { theme, setTheme } = useTheme();

  const THEME_OPTIONS = [
    {
      id: "light" as const,
      label: "Light mode",
      desc: "Warm sand and cream backgrounds for daytime selling and sunlit counters.",
      icon: Sun,
      preview: {
        bg: "bg-[#FAF7F2]",
        cardBg: "bg-white",
        text: "text-[#191A19]",
        accent: "bg-accent",
        border: "border-stone/20",
      },
    },
    {
      id: "dark" as const,
      label: "Dark mode",
      desc: "Deep forest tones that reduce screen glare during long cashier night shifts.",
      icon: Moon,
      preview: {
        bg: "bg-[#05180f]",
        cardBg: "bg-[#092E1E]",
        text: "text-white",
        accent: "bg-accent",
        border: "border-emerald-900/40",
      },
    },
    {
      id: "system" as const,
      label: "System sync",
      desc: "Automatically follows your tablet, register, or computer system schedule.",
      icon: Laptop,
      preview: {
        bg: "bg-gradient-to-r from-[#FAF7F2] to-[#05180f]",
        cardBg: "bg-white/90 dark:bg-[#092E1E]",
        text: "text-charcoal dark:text-white",
        accent: "bg-accent",
        border: "border-stone/20 dark:border-emerald-900/40",
      },
    },
  ];

  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-3 gap-3.5", className)}>
      {THEME_OPTIONS.map((opt) => {
        const isSelected = theme === opt.id;
        const Icon = opt.icon;

        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setTheme(opt.id)}
            className={cn(
              "w-full text-left rounded-xl sm:rounded-2xl p-4 cursor-pointer transition-all flex flex-col border-[1.5px]",
              isSelected
                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_var(--accent)]"
                : "bg-white text-charcoal border-[#d9d5ce] hover:border-[#10251b] dark:bg-card dark:text-foreground dark:border-border",
            )}
          >
            {/* Visual Preview Window */}
            <div
              className={cn(
                "w-full h-20 rounded-xl mb-3 p-2 flex flex-col justify-between overflow-hidden border transition-all",
                opt.preview.bg,
                isSelected ? "border-white/20" : opt.preview.border,
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="size-1.5 rounded-full bg-red-400" />
                  <div className="size-1.5 rounded-full bg-amber-400" />
                  <div className="size-1.5 rounded-full bg-emerald-400" />
                </div>
                <div className={cn("size-2 rounded-full", opt.preview.accent)} />
              </div>
              <div className={cn("rounded-lg p-1.5 shadow-xs", opt.preview.cardBg)}>
                <div className={cn("h-1.5 w-10 rounded-full mb-1", opt.preview.accent)} />
                <div className="h-1 w-14 rounded-full bg-stone/30 dark:bg-white/20" />
              </div>
            </div>

            {/* Label and Check Row */}
            <div className="flex items-center gap-3 w-full">
              <span
                className={cn(
                  "size-8 rounded-lg grid place-items-center shrink-0 transition-colors shadow-2xs",
                  isSelected
                    ? "bg-accent text-white"
                    : "bg-[#f1eee8] dark:bg-muted text-charcoal dark:text-foreground",
                )}
              >
                <Icon className="size-4 stroke-[2.2]" />
              </span>

              <div className="flex-1 min-w-0">
                <b className="block font-bold text-sm sm:text-base leading-tight truncate">
                  {opt.label}
                </b>
              </div>

              {/* Selection Check Circle matching store setup step 1 */}
              <span
                className={cn(
                  "size-5 sm:size-5.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                  isSelected
                    ? "bg-accent border-accent text-white"
                    : "border-[#d9d5ce] dark:border-stone-700 text-transparent",
                )}
              >
                <Check className="size-3.5 stroke-[3]" />
              </span>
            </div>

            <p
              className={cn(
                "text-xs leading-normal mt-2",
                isSelected ? "text-[#cfe0d6]" : "text-[#6b7570] dark:text-muted-foreground",
              )}
            >
              {opt.desc}
            </p>
          </button>
        );
      })}
    </div>
  );
}
