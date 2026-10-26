"use client";

import { FingerprintPattern, KeyRound, ShieldCheck, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface PasskeyEnrollModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEnroll: () => void | Promise<void>;
  onSkip: () => void;
  pending?: boolean;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

export function PasskeyEnrollModal({
  open,
  onOpenChange,
  onEnroll,
  onSkip,
  pending = false,
  title = "Sign in faster with a passkey",
  description = "Skip passwords next time. Sign in securely using your fingerprint, face, or screen lock on this device.",
  confirmText = "Set up passkey",
  cancelText = "Maybe later",
}: PasskeyEnrollModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:rounded-[2rem] p-6 sm:p-7 border border-border/15 dark:border-border shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest/10 text-forest dark:bg-mint/15 dark:text-mint">
            <FingerprintPattern className="size-6" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/10 bg-sand/60 px-2.5 py-0.5 text-xs font-semibold text-ink dark:border-border dark:bg-card dark:text-foreground">
            <ShieldCheck className="size-3.5 text-forest dark:text-mint" />
            Recommended
          </span>
        </div>

        <DialogHeader className="gap-2 mt-2">
          <DialogTitle className="text-xl sm:text-2xl font-bold font-heading text-ink dark:text-foreground tracking-tight">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base text-stone dark:text-muted-foreground leading-relaxed">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2.5 py-2">
          <div className="flex items-start gap-3 rounded-xl border border-border/10 bg-sand/30 p-3 dark:border-border dark:bg-card/60">
            <Zap className="size-4.5 mt-0.5 text-forest dark:text-mint shrink-0" />
            <div className="text-xs sm:text-sm text-ink/80 dark:text-foreground/80 leading-snug">
              <span className="font-semibold text-ink dark:text-foreground block">
                Instant one-tap login
              </span>
              Unlock your cash register and store dashboard in seconds without typing passwords.
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-border/10 bg-sand/30 p-3 dark:border-border dark:bg-card/60">
            <KeyRound className="size-4.5 mt-0.5 text-forest dark:text-mint shrink-0" />
            <div className="text-xs sm:text-sm text-ink/80 dark:text-foreground/80 leading-snug">
              <span className="font-semibold text-ink dark:text-foreground block">
                Phishing-resistant security
              </span>
              Passkeys can never be guessed, stolen in a data breach, or tricked by fake websites.
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col-reverse sm:flex-row gap-2.5 pt-2">
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={onSkip}
            className="w-full sm:w-auto text-stone hover:text-ink font-semibold"
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            variant="accent"
            pending={pending}
            onClick={onEnroll}
            icon={<FingerprintPattern />}
            className="w-full sm:w-auto font-bold"
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
