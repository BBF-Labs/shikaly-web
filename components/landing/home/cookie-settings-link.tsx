"use client";

import type { ReactNode } from "react";

import { openCookieSettings } from "./cookie-consent";

export function CookieSettingsLink({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {children}
    </button>
  );
}
