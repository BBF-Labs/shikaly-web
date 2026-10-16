"use client";

import { Gauge, PanelLeftClose, Volume2, Zap } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

export interface DisplayPreferencesProps {
  highContrast: boolean;
  onToggleHighContrast: (val: boolean) => void;
  sidebarCollapsed?: boolean;
  onToggleSidebarCollapsed?: (val: boolean) => void;
  className?: string;
}

export function DisplayPreferences({
  highContrast,
  onToggleHighContrast,
  sidebarCollapsed = false,
  onToggleSidebarCollapsed,
  className,
}: DisplayPreferencesProps) {
  const [hardwareAcceleration, setHardwareAcceleration] = useState(true);
  const [scannerSound, setScannerSound] = useState(true);

  return (
    <div className={cn("space-y-3", className)}>
      {/* High Contrast Toggle */}
      <div className="flex items-center justify-between p-4 rounded-2xl border border-stone/15 bg-stone/5 dark:bg-muted/20 dark:border-border">
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-xl bg-stone/10 flex items-center justify-center shrink-0 dark:bg-muted mt-0.5">
            <Zap className="size-4.5 text-charcoal dark:text-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-charcoal dark:text-foreground">
              High contrast register
            </p>
            <p className="text-xs text-stone dark:text-muted-foreground mt-0.5 max-w-md">
              Thickens card outlines and boosts text contrast for outdoor stalls and dimly lit cashier booths.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={highContrast}
          onClick={() => onToggleHighContrast(!highContrast)}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
            highContrast ? "bg-accent" : "bg-stone/30 dark:bg-muted",
          )}
        >
          <span
            className={cn(
              "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
              highContrast ? "translate-x-5" : "translate-x-0",
            )}
          />
        </button>
      </div>

      {/* Compact Icon Rail Toggle */}
      {onToggleSidebarCollapsed && (
        <div className="flex items-center justify-between p-4 rounded-2xl border border-stone/15 bg-stone/5 dark:bg-muted/20 dark:border-border">
          <div className="flex items-start gap-3">
            <div className="size-9 rounded-xl bg-stone/10 flex items-center justify-center shrink-0 dark:bg-muted mt-0.5">
              <PanelLeftClose className="size-4.5 text-charcoal dark:text-foreground" />
            </div>
            <div>
              <p className="text-sm font-bold text-charcoal dark:text-foreground">
                Compact icon rail (68px)
              </p>
              <p className="text-xs text-stone dark:text-muted-foreground mt-0.5 max-w-md">
                Collapses the sidebar to an ultra-slim 68px icon rail to maximize screen space for sales and inventory.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sidebarCollapsed}
            onClick={() => onToggleSidebarCollapsed(!sidebarCollapsed)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
              sidebarCollapsed ? "bg-accent" : "bg-stone/30 dark:bg-muted",
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                sidebarCollapsed ? "translate-x-5" : "translate-x-0",
              )}
            />
          </button>
        </div>
      )}

      {/* Hardware Acceleration Toggle with Gauge icon */}
      <div className="flex items-center justify-between p-4 rounded-2xl border border-stone/15 bg-stone/5 dark:bg-muted/20 dark:border-border">
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-xl bg-stone/10 flex items-center justify-center shrink-0 dark:bg-muted mt-0.5">
            <Gauge className="size-4.5 text-charcoal dark:text-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-charcoal dark:text-foreground">
              Fluid POS transitions (60fps)
            </p>
            <p className="text-xs text-stone dark:text-muted-foreground mt-0.5 max-w-md">
              Uses hardware-accelerated transforms for instant barcode beeps and cart item fly-in animations.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={hardwareAcceleration}
          onClick={() => setHardwareAcceleration(!hardwareAcceleration)}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
            hardwareAcceleration ? "bg-accent" : "bg-stone/30 dark:bg-muted",
          )}
        >
          <span
            className={cn(
              "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
              hardwareAcceleration ? "translate-x-5" : "translate-x-0",
            )}
          />
        </button>
      </div>

      {/* Scanner audio chime */}
      <div className="flex items-center justify-between p-4 rounded-2xl border border-stone/15 bg-stone/5 dark:bg-muted/20 dark:border-border">
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-xl bg-stone/10 flex items-center justify-center shrink-0 dark:bg-muted mt-0.5">
            <Volume2 className="size-4.5 text-charcoal dark:text-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-charcoal dark:text-foreground">
              Audio feedback on scan
            </p>
            <p className="text-xs text-stone dark:text-muted-foreground mt-0.5 max-w-md">
              Plays an immediate subtle chime when a physical barcode or camera scanner registers a barcode match.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={scannerSound}
          onClick={() => setScannerSound(!scannerSound)}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
            scannerSound ? "bg-accent" : "bg-stone/30 dark:bg-muted",
          )}
        >
          <span
            className={cn(
              "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
              scannerSound ? "translate-x-5" : "translate-x-0",
            )}
          />
        </button>
      </div>
    </div>
  );
}
