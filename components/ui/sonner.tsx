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
            "!rounded-[16px] !border-[1.5px] !border-[#10251b] !shadow-[4px_4px_0_#10251b] !font-body !text-sm !font-medium !p-4 !text-[#10251b] !bg-white",
          title: "!font-bold !text-[#10251b]",
          description: "!text-xs !text-[#59635e] !mt-0.5",
          actionButton:
            "!rounded-[10px] !bg-[#10251b] !text-white !font-bold !px-3 !py-1.5",
          cancelButton:
            "!rounded-[10px] !bg-[#f1eee8] !text-[#10251b] !font-bold !px-3 !py-1.5",
          closeButton:
            "!border-[1.5px] !border-[#10251b] !bg-white !text-[#10251b] hover:!bg-[#f1eee8]",
          success: "!bg-[#d9f2e3] !border-[#10251b] !text-[#10251b]",
          error: "!bg-[#ffe8e8] !border-[#10251b] !text-[#10251b]",
          info: "!bg-[#faf7f2] !border-[#10251b] !text-[#10251b]",
          warning: "!bg-[#fff4e0] !border-[#10251b] !text-[#10251b]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
