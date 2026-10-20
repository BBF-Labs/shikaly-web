"use client";

import { Check, Pipette } from "lucide-react";
import React, { useRef } from "react";

import { PRESET_COLOR_THEMES, type ColorThemeOption } from "@/hooks/use-appearance";
import { cn } from "@/lib/utils";

export interface ColorThemeSelectorProps {
  currentValue: string;
  onSelect: (value: string) => void;
  className?: string;
}

export function ColorThemeSelector({
  currentValue,
  onSelect,
  className,
}: ColorThemeSelectorProps) {
  const isCustomSelected = currentValue.startsWith("#") || currentValue === "custom";
  const customHex = currentValue.startsWith("#") ? currentValue : "#f15a24";
  const colorInputRef = useRef<HTMLInputElement>(null);

  const ALL_OPTIONS: (ColorThemeOption & { isCustomCard?: boolean })[] = [
    ...PRESET_COLOR_THEMES,
    {
      id: "custom",
      name: "Custom Accent",
      label: "Custom Accent",
      primary: customHex,
      hover: customHex,
      border: customHex,
      bgSoft: "rgba(241, 90, 36, 0.12)",
      desc: isCustomSelected ? `Hex: ${customHex.toUpperCase()}` : "Enter custom store hex",
      isCustomCard: true,
    },
  ];

  return (
    <div className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5", className)}>
      {ALL_OPTIONS.map((theme) => {
        const isCustom = theme.isCustomCard;
        const isSelected = isCustom ? isCustomSelected : currentValue === theme.id;
        const displayColor = isCustom ? customHex : theme.primary;

        return (
          <div
            key={theme.id}
            role="radio"
            tabIndex={0}
            aria-checked={isSelected}
            onClick={() => {
              if (isCustom) {
                onSelect(customHex);
              } else {
                onSelect(theme.id);
              }
            }}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) {
                return;
              }
              e.preventDefault();
              onSelect(isCustom ? customHex : theme.id);
            }}
            className={cn(
              "w-full text-left rounded-xl sm:rounded-2xl p-4 cursor-pointer transition-all flex items-center justify-between border-[1.5px] min-h-[76px]",
              isSelected
                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_var(--accent)]"
                : "bg-white text-charcoal border-[#d9d5ce] hover:border-[#10251b] dark:bg-card dark:text-foreground dark:border-border",
            )}
          >
            <div className="flex items-center gap-3.5 w-full min-w-0">
              {/* Color Swatch Icon Container matching Step 1 selection UI */}
              <span
                onClick={(e) => {
                  if (isCustom) {
                    e.stopPropagation();
                    onSelect(customHex);
                    colorInputRef.current?.click();
                  }
                }}
                className={cn(
                  "size-9 sm:size-10 rounded-xl grid place-items-center shrink-0 transition-colors shadow-xs relative overflow-hidden",
                  isSelected
                    ? "bg-accent text-white"
                    : "bg-[#f1eee8] dark:bg-muted text-charcoal dark:text-foreground",
                  isCustom && "hover:opacity-90 cursor-pointer",
                )}
                style={!isSelected ? { borderLeft: `4px solid ${displayColor}` } : undefined}
                title={isCustom ? "Click to open color picker" : undefined}
              >
                <span
                  className="size-3.5 rounded-full shadow-2xs border border-black/10 dark:border-white/10"
                  style={{ backgroundColor: displayColor }}
                />
              </span>

              {/* Title & Subtitle Info */}
              <div className="flex-1 min-w-0">
                <b className="block font-bold text-sm sm:text-base leading-tight mb-0.5 truncate">
                  {theme.name}
                </b>

                {isCustom ? (
                  /* Custom hex & picker fit compactly on subtitle line */
                  <div
                    className="flex items-center gap-1.5 mt-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 border text-xs font-mono font-bold uppercase transition-colors",
                        isSelected
                          ? "bg-black/25 border-white/20 text-white"
                          : "bg-[#f1eee8] dark:bg-muted border-stone/20 text-charcoal dark:text-foreground",
                      )}
                    >
                      <span className="opacity-60 text-[10px]">#</span>
                      <input
                        type="text"
                        value={customHex.replace("#", "")}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
                          onSelect(`#${val}`);
                        }}
                        placeholder="F15A24"
                        maxLength={6}
                        className={cn(
                          "w-14 bg-transparent outline-none text-xs font-mono font-bold uppercase",
                          isSelected
                            ? "text-white placeholder-white/40"
                            : "text-charcoal dark:text-foreground placeholder-stone-400",
                        )}
                      />
                    </div>

                    <input
                      ref={colorInputRef}
                      type="color"
                      value={customHex.startsWith("#") && customHex.length === 7 ? customHex : "#f15a24"}
                      onChange={(e) => onSelect(e.target.value)}
                      className="sr-only"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        onSelect(customHex);
                        colorInputRef.current?.click();
                      }}
                      className={cn(
                        "size-5.5 rounded-md border grid place-items-center shrink-0 transition-colors cursor-pointer",
                        isSelected
                          ? "bg-white/15 hover:bg-white/25 border-white/20 text-white"
                          : "bg-[#f1eee8] hover:bg-[#e8e4dc] dark:bg-muted dark:hover:bg-stone-800 border-stone/20 text-charcoal dark:text-foreground",
                      )}
                      title="Open color wheel picker"
                    >
                      <Pipette className="size-2.5 stroke-[2]" />
                    </button>
                  </div>
                ) : (
                  <p
                    className={cn(
                      "text-xs leading-normal truncate",
                      isSelected ? "text-[#cfe0d6]" : "text-[#6b7570] dark:text-muted-foreground",
                    )}
                  >
                    {theme.desc}
                  </p>
                )}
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
                <Check className="size-3.5 stroke-3" />
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
