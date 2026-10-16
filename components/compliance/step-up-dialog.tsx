"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";

import { FormField, NoticeBanner, OtpCodeInput, PillButton, TextInput } from "@/components/auth";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { TStepUpFactor } from "@/interface";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";

const CODE_LENGTH = 6;

type TDialogFactor = Exclude<TStepUpFactor, "passkey">;

const FACTOR_TABS: { value: TDialogFactor; label: string }[] = [
  { value: "totp", label: "Authenticator code" },
  { value: "password", label: "Password" },
];

const FACTOR_PROMPTS: Record<TDialogFactor, string> = {
  totp: "Enter the 6-digit code from your authenticator app.",
  password: "Enter the password you sign in with.",
  recovery_code: "Enter one of the backup codes you saved when you set up two-step sign-in.",
};

export interface StepUpDialogProps {
  open: boolean;
  /** What's being confirmed, e.g. "You're changing where we pay your takings." */
  reason: string;
  onCancel: () => void;
  onConfirm: (factor: TStepUpFactor, code: string) => void;
  pending?: boolean;
  /** Why the last attempt failed. */
  error?: string | null;
}

/**
 * The step-up check before a sensitive change (SRS-IAM-FR-020): a fresh authenticator code,
 * backup code or password, traded by the page for a single-use `X-Step-Up-Ticket`.
 */
export function StepUpDialog({ open, reason, onCancel, onConfirm, pending, error }: StepUpDialogProps) {
  const [factor, setFactor] = useState<TDialogFactor>("totp");
  const [code, setCode] = useState("");

  const ready = factor === "totp" ? code.length === CODE_LENGTH : code.trim().length > 0;

  const switchFactor = (next: TDialogFactor) => {
    setFactor(next);
    setCode("");
  };

  const confirm = (value = code) => {
    if (pending) return;
    onConfirm(factor, factor === "totp" ? value : value.trim());
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) onCancel();
      }}
    >
      <DialogContent className="max-w-md gap-0 rounded-[1.75rem] border-none bg-white p-6 font-body text-charcoal shadow-[0_24px_60px_rgb(29_30_27/0.18)] sm:p-7">
        <span
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-ember-soft text-ember"
        >
          <ShieldCheck className="size-6" />
        </span>
        <DialogTitle className="mt-4 font-display text-2xl font-extrabold tracking-tight text-charcoal">
          Confirm it&apos;s you
        </DialogTitle>
        <DialogDescription className="mt-1.5 text-sm leading-relaxed text-stone">
          {reason} {FACTOR_PROMPTS[factor]}
        </DialogDescription>

        <form
          noValidate
          className="mt-5 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (ready) confirm();
          }}
        >
          {factor !== "recovery_code" && (
            <div role="tablist" aria-label="How to confirm" className="flex rounded-full bg-sand p-1">
              {FACTOR_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={factor === tab.value}
                  onClick={() => switchFactor(tab.value)}
                  className={cn(
                    "pressable h-9 flex-1 rounded-full text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ember",
                    factor === tab.value
                      ? "bg-white text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.08)]"
                      : "text-stone hover:text-charcoal",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {factor === "totp" && (
            <OtpCodeInput
              id="step-up-code"
              value={code}
              onChange={setCode}
              onComplete={(value) => confirm(value)}
              invalid={!!error}
              disabled={pending}
              autoFocus
              aria-label="Authenticator code"
            />
          )}
          {factor === "password" && (
            <FormField label="Password" htmlFor="step-up-password">
              <TextInput
                id="step-up-password"
                type="password"
                autoComplete="current-password"
                autoFocus
                value={code}
                onChange={(event) => setCode(event.target.value)}
                invalid={!!error}
                disabled={pending}
              />
            </FormField>
          )}
          {factor === "recovery_code" && (
            <FormField label="Backup code" htmlFor="step-up-recovery">
              <TextInput
                id="step-up-recovery"
                autoComplete="one-time-code"
                autoCapitalize="characters"
                spellCheck={false}
                autoFocus
                value={code}
                onChange={(event) => setCode(event.target.value)}
                invalid={!!error}
                disabled={pending}
                className="font-mono tracking-wide"
              />
            </FormField>
          )}

          {error && (
            <NoticeBanner live title="We couldn't confirm it's you">
              {error}
            </NoticeBanner>
          )}

          <button
            type="button"
            onClick={() => switchFactor(factor === "recovery_code" ? "totp" : "recovery_code")}
            className={cn(COMPLIANCE_STYLES.TEXT_ACTION, "w-fit text-xs")}
          >
            {factor === "recovery_code" ? "Use my authenticator app instead" : "Lost your phone? Use a backup code"}
          </button>

          <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <PillButton size="md" variant="outline" className="sm:w-auto" onClick={onCancel} disabled={pending}>
              Cancel
            </PillButton>
            <PillButton type="submit" size="md" className="sm:w-auto" pending={pending} disabled={!ready}>
              Confirm
            </PillButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
