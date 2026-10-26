"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface SellDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  /** An icon badge beside the title. */
  icon?: React.ReactNode;
  children: React.ReactNode;
  /** Sticky actions under the body. */
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
  bodyClassName?: string;
  /** Hides the close button for a step that must be finished or cancelled explicitly. */
  hideClose?: boolean;
  /** Keeps the dialog open when the backdrop is clicked; Esc and its buttons still close it. */
  disablePointerDismissal?: boolean;
  /** Where focus lands on open; defaults to the first focusable control. */
  initialFocus?: React.RefObject<HTMLElement | null>;
}

const SIZE_CLASSES: Record<NonNullable<SellDialogProps["size"]>, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-xl",
  lg: "sm:max-w-3xl",
};

/** The till's light dialog: a bottom sheet on phones, a centred card from `sm` up. Esc closes it. */
export function SellDialog({
  open,
  onOpenChange,
  title,
  description,
  icon,
  children,
  footer,
  size = "sm",
  className,
  bodyClassName,
  hideClose = false,
  disablePointerDismissal = false,
  initialFocus,
}: SellDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)} disablePointerDismissal={disablePointerDismissal}>
      <DialogContent
        showClose={false}
        initialFocus={initialFocus}
        className={cn(
          "top-auto bottom-0 left-0 flex max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-t-[1.75rem] rounded-b-none border-none bg-(--lp-bg) p-0 font-body text-(--lp-ink) shadow-[0_24px_60px_rgb(29_30_27/0.25)] ring-1 ring-charcoal/5",
          "sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[1.25rem]",
          SIZE_CLASSES[size],
          className,
        )}
      >
        <div className="flex shrink-0 items-start gap-3 px-5 pt-5 pb-3 sm:px-6 sm:pt-6">
          {icon && (
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[1rem] bg-card text-(--lp-ink) ring-1 ring-charcoal/5 [&_svg]:size-5">
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <DialogTitle className="font-display text-xl font-semibold tracking-tight text-(--lp-ink) sm:text-2xl">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="text-sm leading-relaxed text-(--lp-muted)">{description}</DialogDescription>
            )}
          </div>
          {!hideClose && (
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                className="-mt-1 -mr-1 size-11 rounded-full text-(--lp-muted) hover:bg-card hover:text-(--lp-ink)"
              />
            }
          >
            <X className="size-5" aria-hidden="true" />
          </DialogClose>
          )}
        </div>
        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-5 pb-5 sm:px-6 sm:pb-6 w-full max-w-full min-w-0",
            bodyClassName,
          )}
        >
          {children}
        </div>
        {footer && (
          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-charcoal/5 bg-white/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
