"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ duration = 6000, ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="system"
      className="toaster group"
      duration={duration}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
