"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Custom Shikaly Toaster with Paylead tactile card-pop aesthetics:
 * - Positioned at top-right for all event types
 * - 1.5px ink border and hard drop shadow (4px 4px 0 #10251b)
 * - Tailored themes for success, error, info, warning
 */
const Toaster = ({
  duration = 5000,
  position = "top-right",
  ...props
}: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position={position}
      className="toaster group font-body !z-[2147483647]"
      style={{ zIndex: 2147483647 }}
      duration={duration}
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!rounded-[1.25rem] !border-0 !shadow-none !text-[0.9375rem] !font-medium !p-4 !text-(--lp-ink,var(--ink)) !bg-(--lp-surface,var(--card))",
          title: "!font-bold !text-(--lp-ink,var(--ink))",
          description: "!text-sm !text-(--lp-muted,var(--muted)) !mt-0.5",
          actionButton:
            "!rounded-full !bg-(--lp-ink,var(--ink)) !text-(--lp-bg,#fff) !font-bold !px-4 !py-1.5",
          cancelButton:
            "!rounded-full !bg-(--lp-raise,var(--bg-2)) !text-(--lp-ink,var(--ink)) !font-bold !px-4 !py-1.5",
          closeButton:
            "!border-0 !bg-(--lp-surface,var(--card)) !text-(--lp-ink,var(--ink)) hover:!bg-(--lp-raise,var(--bg-2))",
          success: "!bg-(--lp-mint,var(--mint)) !border-0 !text-(--lp-mint-ink,var(--mint-ink))",
          error: "!bg-[color-mix(in_oklab,var(--destructive)_14%,var(--lp-surface,var(--card)))] !border-0 !text-(--lp-ink,var(--ink))",
          info: "!bg-(--lp-surface,var(--card)) !border-0 !text-(--lp-ink,var(--ink))",
          warning: "!bg-[color-mix(in_oklab,var(--warning)_18%,var(--lp-surface,var(--card)))] !border-0 !text-(--lp-ink,var(--ink))",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
