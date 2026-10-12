"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  /** Disables both buttons and swaps the confirm button's label while the action is in flight. */
  isPending?: boolean;
  pendingLabel?: string;
  /** `destructive` for an irreversible/high-consequence action (delete, revoke); `default` otherwise (approve). */
  variant?: "default" | "destructive";
  confirmIcon?: ReactNode;
}

/**
 * Generic "are you sure?" prompt for a single-target admin action (delete a
 * role/permission, approve/revoke/confirm a role binding) — the same shape
 * `components/layout/logout-confirm-dialog.tsx` hand-rolled for logout,
 * pulled out once a second and third caller needed the identical
 * open/cancel/confirm/pending wiring. Pure/controlled: the caller owns
 * `open` and the mutation `onConfirm` triggers.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  isPending = false,
  pendingLabel = "Working…",
  variant = "default",
  confirmIcon,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={isPending} />}>
            {cancelLabel}
          </DialogClose>
          <Button
            variant={variant === "destructive" ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={isPending}
          >
            {confirmIcon}
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
