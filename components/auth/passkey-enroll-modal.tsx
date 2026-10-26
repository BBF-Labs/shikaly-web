"use client";

import { FingerprintPattern, KeyRound, Zap } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { IconBadge } from "./icon-badge";
import { PillButton } from "./pill-button";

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

const BENEFITS = [
  {
    icon: Zap,
    title: "Instant one-tap login",
    body: "Unlock your cash register and store dashboard in seconds without typing passwords.",
  },
  {
    icon: KeyRound,
    title: "Phishing-resistant security",
    body: "Passkeys can never be guessed, stolen in a data breach, or tricked by fake websites.",
  },
] as const;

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
  const theme =
    typeof document === "undefined"
      ? undefined
      : (document.querySelector(".lp")?.getAttribute("data-theme") ?? undefined);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showClose={false}
        data-theme={theme}
        className="lp max-w-md gap-0 rounded-[1.25rem] border-0 bg-(--lp-bg) p-6 text-(--lp-ink) sm:p-8"
      >
        <IconBadge>
          <FingerprintPattern strokeWidth={1.75} />
        </IconBadge>

        <DialogHeader className="mt-6 gap-3">
          <DialogTitle className="text-[1.75rem] leading-[1.05] font-semibold tracking-[-0.035em] text-(--lp-ink) sm:text-[2rem]">
            {title}
          </DialogTitle>
          <DialogDescription className="text-[17px] leading-relaxed text-(--lp-muted)">
            {description}
          </DialogDescription>
        </DialogHeader>

        <ul className="mt-6 flex flex-col gap-3">
          {BENEFITS.map(({ icon: Icon, title: benefit, body }) => (
            <li
              key={benefit}
              className="flex items-start gap-3 rounded-[0.75rem] bg-(--lp-surface) p-4"
            >
              <Icon className="mt-1 size-5 shrink-0 text-(--lp-ink)" aria-hidden="true" />
              <div className="text-[17px] leading-snug text-(--lp-muted)">
                <span className="block font-semibold text-(--lp-ink)">{benefit}</span>
                {body}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-col gap-3">
          <PillButton
            variant="primary"
            pending={pending}
            onClick={onEnroll}
            icon={<FingerprintPattern />}
          >
            {confirmText}
          </PillButton>
          <PillButton variant="outline" disabled={pending} onClick={onSkip}>
            {cancelText}
          </PillButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
