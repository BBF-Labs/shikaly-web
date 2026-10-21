"use client";

import { useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { usePushAlerts } from "@/hooks/use-push-alerts";

const ASKED_KEY = "shikaly_push_prompt_asked";

function alreadyAsked(): boolean {
  try {
    return window.localStorage.getItem(ASKED_KEY) !== null;
  } catch {
    return true;
  }
}

function markAsked(): void {
  try {
    window.localStorage.setItem(ASKED_KEY, String(Date.now()));
  } catch {
    // Without storage the prompt may return next visit.
  }
}

export function PushPrompt() {
  const alerts = usePushAlerts();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (alerts.state !== "off" || alreadyAsked()) return;
    const timer = window.setTimeout(() => setOpen(true), 2500);
    return () => window.clearTimeout(timer);
  }, [alerts.state]);

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) markAsked();
        setOpen(next);
      }}
      title="Turn on alerts?"
      description="Get a quick alert on this device for sales, payments, low stock and approvals, even when Shikaly is closed. You can change this any time in Settings."
      confirmLabel="Turn on alerts"
      cancelLabel="Not now"
      variant="forest"
      isPending={alerts.busy}
      pendingLabel="Turning on…"
      onConfirm={() => {
        markAsked();
        void alerts.enable().finally(() => setOpen(false));
      }}
    />
  );
}
