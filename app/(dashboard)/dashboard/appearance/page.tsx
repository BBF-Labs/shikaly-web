"use client";

import { FolderTree, LayoutTemplate, Palette, Sliders, Sun } from "lucide-react";
import { toast } from "sonner";

import {
  ColorThemeSelector,
  DisplayPreferences,
  NavStyleSelector,
  SidebarStyleSelector,
  ThemeModeSelector,
} from "@/components/dashboard";
import { useAppearance } from "@/hooks/use-appearance";
import { useTheme } from "@/hooks/use-theme";

/**
 * Appearance settings page:
 * - Theme mode (Light / Dark / System)
 * - Brand accent colors (Presets + Custom hex with Pipette picker)
 * - Sidebar shell style (Full Height Straight vs Floating Curved Card)
 * - Tab items layout (Direct Flat List vs Workflow Categories)
 * - Terminal display & feedback settings (High contrast, compact rail, 60fps, scanner audio)
 */
export default function AppearancePage() {
  const { theme, resolvedTheme } = useTheme();
  const {
    sidebarShell,
    setSidebarShell,
    navItemsStyle,
    setNavItemsStyle,
    sidebarCollapsed,
    setSidebarCollapsed,
    accentValue,
    setAccent,
    currentTheme,
    highContrast,
    setHighContrast,
  } = useAppearance();

  return (
    <div className="flex flex-col w-full">
      {/* Page Header */}
      <div className="pb-6 border-b border-stone/15 dark:border-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl dark:text-foreground">
              Appearance
            </h1>
            <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
              Customize how Shikaly looks on this terminal, cashier till and device.
            </p>
          </div>

          {/* Active summary pill */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-stone/10 px-3.5 py-1.5 text-xs font-bold text-charcoal dark:bg-muted dark:text-foreground border border-stone/15 dark:border-border shadow-2xs">
              <span
                className="size-2.5 rounded-full shadow-2xs"
                style={{ backgroundColor: currentTheme.primary }}
                aria-hidden="true"
              />
              <span>{currentTheme.name}</span>
              <span className="opacity-30">/</span>
              <span className="capitalize">
                {theme === "system" ? `System (${resolvedTheme ?? "light"})` : (theme ?? "Light")}
              </span>
              <span className="opacity-30">/</span>
              <span>{sidebarShell === "full_height" ? "Full Height" : "Floating Card"}</span>
              <span className="opacity-30">/</span>
              <span>{navItemsStyle === "flat" ? "Flat List" : "Grouped"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Row 1: Theme mode */}
      <section className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 xl:gap-8 py-6 border-b border-stone/15 dark:border-border">
        <div>
          <h2 className="font-heading font-bold text-base text-charcoal dark:text-foreground flex items-center gap-2">
            <Sun className="size-4 text-accent" />
            <span>Theme mode</span>
          </h2>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
            Choose between light and dark backgrounds for daytime selling or low-glare night shifts.
          </p>
        </div>
        <div>
          <ThemeModeSelector />
        </div>
      </section>

      {/* Row 2: Brand accent color theme (Presets + Custom) */}
      <section className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 xl:gap-8 py-6 border-b border-stone/15 dark:border-border">
        <div>
          <h2 className="font-heading font-bold text-base text-charcoal dark:text-foreground flex items-center gap-2">
            <Palette className="size-4 text-accent" />
            <span>Brand accent</span>
          </h2>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
            Select your store&apos;s highlight color for active navigation tabs, buttons, checkout chips, and shortcuts, or enter your own custom brand color.
          </p>
        </div>
        <div>
          <ColorThemeSelector
            currentValue={accentValue}
            onSelect={(val) => {
              setAccent(val);
              if (val.startsWith("#")) {
                toast.success(`Custom brand accent applied: ${val.toUpperCase()}`);
              } else {
                toast.success("Theme accent updated");
              }
            }}
          />
        </div>
      </section>

      {/* Row 3: Sidebar shell layout (Full Height Straight vs Floating Curved Card) */}
      <section className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 xl:gap-8 py-6 border-b border-stone/15 dark:border-border">
        <div>
          <h2 className="font-heading font-bold text-base text-charcoal dark:text-foreground flex items-center gap-2">
            <LayoutTemplate className="size-4 text-accent" />
            <span>Sidebar shell</span>
          </h2>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
            Toggle between the straight full-height viewport presentation and the floating curved card with rounded corners.
          </p>
        </div>
        <div>
          <SidebarStyleSelector
            currentShell={sidebarShell}
            onSelect={(shell) => {
              setSidebarShell(shell);
              toast.success(
                shell === "full_height"
                  ? "Sidebar switched to Full Height (Straight & Edge-to-Edge)"
                  : "Sidebar switched to Floating Curved Card"
              );
            }}
          />
        </div>
      </section>

      {/* Row 4: Tab items style (Direct Flat List vs Workflow Categories) */}
      <section className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 xl:gap-8 py-6 border-b border-stone/15 dark:border-border">
        <div>
          <h2 className="font-heading font-bold text-base text-charcoal dark:text-foreground flex items-center gap-2">
            <FolderTree className="size-4 text-accent" />
            <span>Tab items layout</span>
          </h2>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
            Choose between a direct flat list of all menu options or organized workflow category accordions.
          </p>
        </div>
        <div>
          <NavStyleSelector
            currentStyle={navItemsStyle}
            onSelect={(style) => {
              setNavItemsStyle(style);
              toast.success(
                style === "flat"
                  ? "Navigation set to Direct Flat List"
                  : "Navigation set to Workflow Categories"
              );
            }}
          />
        </div>
      </section>

      {/* Row 5: Display & Feedback preferences */}
      <section className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 xl:gap-8 py-6">
        <div>
          <h2 className="font-heading font-bold text-base text-charcoal dark:text-foreground flex items-center gap-2">
            <Sliders className="size-4 text-accent" />
            <span>Display &amp; feedback</span>
          </h2>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
            Terminal-specific contrast enhancements, compact rail mode, and animation performance settings for busy counters.
          </p>
        </div>
        <div>
          <DisplayPreferences
            highContrast={highContrast}
            onToggleHighContrast={(val) => {
              setHighContrast(val);
              toast.success(val ? "High contrast enabled" : "Standard contrast restored");
            }}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebarCollapsed={(val) => {
              setSidebarCollapsed(val);
              toast.success(val ? "Compact icon rail enabled" : "Expanded sidebar restored");
            }}
          />
        </div>
      </section>
    </div>
  );
}
