"use client";

import { useEffect, useState } from "react";

import { getItem, setItem, STORAGE_KEYS } from "@/lib";

export type TSidebarShell = "full_height" | "floating";
export type TNavItemsStyle = "flat" | "grouped";

export interface ColorThemeOption {
  id: string;
  name: string;
  label: string;
  primary: string; // hex
  hover: string;
  border: string;
  bgSoft: string;
  desc: string;
  isCustom?: boolean;
}

export const PRESET_COLOR_THEMES: ColorThemeOption[] = [
  {
    id: "orange",
    name: "Shikaly Orange",
    label: "Signature Orange",
    primary: "#f15a24",
    hover: "#d94b18",
    border: "#f15a24",
    bgSoft: "rgba(241, 90, 36, 0.12)",
    desc: "Shikaly's signature high-energy commerce orange",
  },
  {
    id: "emerald",
    name: "Forest Emerald",
    label: "Forest Emerald",
    primary: "#10b981",
    hover: "#059669",
    border: "#10b981",
    bgSoft: "rgba(16, 185, 129, 0.12)",
    desc: "Ghanaian pharmacy and herbal health emerald",
  },
  {
    id: "amber",
    name: "African Amber",
    label: "African Amber",
    primary: "#f59e0b",
    hover: "#d97706",
    border: "#f59e0b",
    bgSoft: "rgba(245, 158, 11, 0.12)",
    desc: "Warm merchant gold and marketplace amber",
  },
  {
    id: "blue",
    name: "Ocean Cobalt",
    label: "Ocean Cobalt",
    primary: "#3b82f6",
    hover: "#2563eb",
    border: "#3b82f6",
    bgSoft: "rgba(59, 130, 246, 0.12)",
    desc: "Maritime logistics and wholesale trading blue",
  },
  {
    id: "purple",
    name: "Royal Violet",
    label: "Royal Violet",
    primary: "#8b5cf6",
    hover: "#7c3aed",
    border: "#8b5cf6",
    bgSoft: "rgba(139, 92, 246, 0.12)",
    desc: "Boutique fashion and luxury cosmetics violet",
  },
];

export function applyAccentToCss(accentHex: string) {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty("--accent", accentHex);
  document.documentElement.style.setProperty("--sidebar-accent", accentHex);
  document.documentElement.style.setProperty("--ember", accentHex);
}

/**
 * Manages appearance preferences:
 * - sidebarShell: "full_height" (straight, takes full height) vs "floating" (curved card)
 * - navItemsStyle: "flat" (all links visible directly) vs "grouped" (workflow accordion categories)
 * - sidebarCollapsed: compact 68px icon rail (works with either full_height or floating)
 * - accentValue: preset id or custom hex string stored under STORAGE_KEYS.THEME_ACCENT
 * - highContrast: accessibility contrast boost
 */
export function useAppearance() {
  const [sidebarShell, setSidebarShellState] = useState<TSidebarShell>(() => {
    const stored = getItem<string>(STORAGE_KEYS.SIDEBAR_STYLE);
    if (stored === "full_height") return "full_height";
    return "floating";
  });

  const [navItemsStyle, setNavItemsStyleState] = useState<TNavItemsStyle>(() => {
    return getItem<TNavItemsStyle>(STORAGE_KEYS.NAV_ITEMS_STYLE) ?? "grouped";
  });

  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() => {
    return getItem<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED) ?? false;
  });

  const [accentValue, setAccentValueState] = useState<string>(() => {
    return getItem<string>(STORAGE_KEYS.THEME_ACCENT) ?? "orange";
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    return getItem<boolean>(STORAGE_KEYS.HIGH_CONTRAST) ?? false;
  });

  const isCustom = accentValue.startsWith("#") || accentValue === "custom";
  const customHex = accentValue.startsWith("#") ? accentValue : "#f43f5e";

  const resolvedHex = isCustom
    ? customHex
    : (PRESET_COLOR_THEMES.find((c) => c.id === accentValue)?.primary ?? "#f15a24");

  useEffect(() => {
    const storedShell = getItem<string>(STORAGE_KEYS.SIDEBAR_STYLE);
    const parsedShell: TSidebarShell = storedShell === "full_height" ? "full_height" : "floating";
    if (parsedShell !== sidebarShell) {
      setSidebarShellState(parsedShell);
    }

    const storedNav = getItem<TNavItemsStyle>(STORAGE_KEYS.NAV_ITEMS_STYLE);
    if (storedNav && storedNav !== navItemsStyle) {
      setNavItemsStyleState(storedNav);
    }

    const storedCollapsed = getItem<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED);
    if (storedCollapsed !== null && storedCollapsed !== sidebarCollapsed) {
      setSidebarCollapsedState(storedCollapsed);
    }

    const storedAccent = getItem<string>(STORAGE_KEYS.THEME_ACCENT);
    if (storedAccent && storedAccent !== accentValue) {
      setAccentValueState(storedAccent);
      const isC = storedAccent.startsWith("#") || storedAccent === "custom";
      const h = isC
        ? (storedAccent.startsWith("#") ? storedAccent : "#f43f5e")
        : (PRESET_COLOR_THEMES.find((c) => c.id === storedAccent)?.primary ?? "#f15a24");
      applyAccentToCss(h);
    } else {
      applyAccentToCss(resolvedHex);
    }

    const storedContrast = getItem<boolean>(STORAGE_KEYS.HIGH_CONTRAST);
    if (storedContrast !== null && storedContrast !== highContrast) {
      setHighContrastState(storedContrast);
    }

    const handler = () => {
      const curStoredShell = getItem<string>(STORAGE_KEYS.SIDEBAR_STYLE);
      const curShell: TSidebarShell =
        curStoredShell === "full_height" ? "full_height" : "floating";
      const curNav = getItem<TNavItemsStyle>(STORAGE_KEYS.NAV_ITEMS_STYLE) ?? "grouped";
      const curCollapsed = getItem<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED) ?? false;
      const curAccent = getItem<string>(STORAGE_KEYS.THEME_ACCENT) ?? "orange";
      const curContrast = getItem<boolean>(STORAGE_KEYS.HIGH_CONTRAST) ?? false;

      setSidebarShellState(curShell);
      setNavItemsStyleState(curNav);
      setSidebarCollapsedState(curCollapsed);
      setAccentValueState(curAccent);
      setHighContrastState(curContrast);

      const isC = curAccent.startsWith("#") || curAccent === "custom";
      const h = isC
        ? (curAccent.startsWith("#") ? curAccent : "#f43f5e")
        : (PRESET_COLOR_THEMES.find((c) => c.id === curAccent)?.primary ?? "#f15a24");
      applyAccentToCss(h);
    };

    window.addEventListener("shikaly:appearance-update", handler);
    return () => window.removeEventListener("shikaly:appearance-update", handler);
  }, [accentValue, highContrast, navItemsStyle, resolvedHex, sidebarCollapsed, sidebarShell]);

  const setSidebarShell = (style: TSidebarShell) => {
    setSidebarShellState(style);
    setItem(STORAGE_KEYS.SIDEBAR_STYLE, style);
    window.dispatchEvent(new Event("shikaly:appearance-update"));
  };

  const setNavItemsStyle = (style: TNavItemsStyle) => {
    setNavItemsStyleState(style);
    setItem(STORAGE_KEYS.NAV_ITEMS_STYLE, style);
    window.dispatchEvent(new Event("shikaly:appearance-update"));
  };

  const setSidebarCollapsed = (val: boolean) => {
    setSidebarCollapsedState(val);
    setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, val);
    if (typeof document !== "undefined") {
      if (val) {
        document.documentElement.dataset.sidebarCollapsed = "true";
      } else {
        delete document.documentElement.dataset.sidebarCollapsed;
      }
    }
    window.dispatchEvent(new Event("shikaly:appearance-update"));
  };

  const setAccent = (value: string) => {
    setAccentValueState(value);
    setItem(STORAGE_KEYS.THEME_ACCENT, value);
    const isC = value.startsWith("#") || value === "custom";
    const h = isC
      ? (value.startsWith("#") ? value : "#f43f5e")
      : (PRESET_COLOR_THEMES.find((c) => c.id === value)?.primary ?? "#f15a24");
    applyAccentToCss(h);
    window.dispatchEvent(new Event("shikaly:appearance-update"));
  };

  const setHighContrast = (val: boolean) => {
    setHighContrastState(val);
    setItem(STORAGE_KEYS.HIGH_CONTRAST, val);
    if (typeof document !== "undefined") {
      if (val) {
        document.documentElement.classList.add("high-contrast");
      } else {
        document.documentElement.classList.remove("high-contrast");
      }
    }
    window.dispatchEvent(new Event("shikaly:appearance-update"));
  };

  const currentTheme: ColorThemeOption = isCustom
    ? {
        id: "custom",
        name: "Custom Brand Accent",
        label: "Custom Accent",
        primary: customHex,
        hover: customHex,
        border: customHex,
        bgSoft: "rgba(241, 90, 36, 0.12)",
        desc: `Custom hex ${customHex.toUpperCase()}`,
        isCustom: true,
      }
    : (PRESET_COLOR_THEMES.find((c) => c.id === accentValue) ?? PRESET_COLOR_THEMES[0]);

  return {
    sidebarShell,
    setSidebarShell,
    navItemsStyle,
    setNavItemsStyle,
    sidebarCollapsed,
    setSidebarCollapsed,
    accentValue,
    setAccent,
    isCustom,
    customHex,
    resolvedHex,
    currentTheme,
    highContrast,
    setHighContrast,
  };
}
