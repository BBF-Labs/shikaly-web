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
      className="toaster group font-body"
      duration={duration}
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "!rounded-[16px] !border !border-border ! !font-body !text-sm !font-medium !p-4 !text-ink !bg-card",
          title: "!font-bold !text-ink",
          description: "!text-xs !text-ink-2 !mt-0.5",
          actionButton:
            "!rounded-[10px] !bg-[#10251b] !text-white !font-bold !px-3 !py-1.5",
          cancelButton:
            "!rounded-[10px] !bg-bg-2 !text-ink !font-bold !px-3 !py-1.5",
          closeButton:
            "!border !border-border !bg-card !text-ink hover:!bg-bg-2",
          success: "!bg-mint !border-border !text-ink",
          error: "!bg-[#ffe8e8] !border-border !text-ink",
          info: "!bg-bg !border-border !text-ink",
          warning: "!bg-[#fff4e0] !border-border !text-ink",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
