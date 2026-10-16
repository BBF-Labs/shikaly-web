"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Darkmode toggle button from the UI reference topbar:
 * `<button class="icon-btn hidden sm:grid" title="Theme">${S.icon('sun')}</button>`
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "icon-btn relative inline-grid size-9 place-items-center rounded-[10px] border border-transparent text-[#3f4a45] transition-colors hover:border-[#e6e2db] hover:bg-[#f1eee8] focus-visible:ring-4 focus-visible:ring-[#f15a24]/30 cursor-pointer outline-none",
        className,
      )}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <Sun className="size-4.5 text-amber-500 transition-transform hover:rotate-45" aria-hidden="true" />
      ) : (
        <Moon className="size-4.5 text-[#3f4a45] transition-transform hover:-rotate-12" aria-hidden="true" />
      )}
    </button>
  );
}
