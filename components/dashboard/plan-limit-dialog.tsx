"use client";

import { Crown } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
} from "@/components/ui/dialog";
import type { IPlanLimitError } from "@/interface";
import { formatPlanLimitMessage, planLimitTitle, ROUTES } from "@/lib";

export interface PlanLimitDialogProps {
  limit: IPlanLimitError | null;
  canManageBilling: boolean;
  onDismiss: () => void;
}

export const BILLING_HREF = `${ROUTES.SETTINGS}#plans`;

export function PlanLimitDialog({ limit, canManageBilling, onDismiss }: PlanLimitDialogProps) {
  return (
    <Dialog open={limit !== null} onOpenChange={(open) => !open && onDismiss()}>
      <DialogContent className="max-w-md">
        {limit && (
          <>
            <DialogHeader>
              <DialogIcon>
                <Crown aria-hidden="true" />
              </DialogIcon>
              <DialogTitle>{planLimitTitle(limit)}</DialogTitle>
              <DialogDescription>
                {formatPlanLimitMessage(limit)}{" "}
                {canManageBilling
                  ? "Upgrade your plan to add more."
                  : "Ask the business owner to upgrade the plan to add more."}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onDismiss}>
                Not now
              </Button>
              {canManageBilling && (
                <ButtonLink href={BILLING_HREF} variant="accent" onClick={onDismiss}>
                  View plans
                </ButtonLink>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
