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
    body: "Use your fingerprint, face or screen lock.",
  },
  {
    icon: KeyRound,
    title: "Phishing-resistant security",
    body: "Passkeys help block fake sign-in pages.",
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
        className="lp max-w-md gap-0 rounded-[1.25rem] border-0 bg-(--lp-bg) p-5 text-(--lp-ink) sm:p-6"
      >
        <div className="flex items-center gap-3">
          <IconBadge className="size-11 shrink-0 [&_svg]:size-5">
            <FingerprintPattern strokeWidth={1.75} />
          </IconBadge>
          <DialogTitle className="text-xl font-bold tracking-tight text-(--lp-ink) sm:text-2xl">
            {title}
          </DialogTitle>
        </div>

        <DialogHeader className="mt-3 gap-1">
          <DialogDescription className="text-sm leading-relaxed text-(--lp-muted)">
            {description}
          </DialogDescription>
        </DialogHeader>

        <ul className="mt-4 flex flex-col gap-2">
          {BENEFITS.map(({ icon: Icon, title: benefit, body }) => (
            <li
              key={benefit}
              className="flex items-start gap-2.5 rounded-[0.75rem] bg-(--lp-surface) p-3"
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-(--lp-ink)" aria-hidden="true" />
              <div className="text-xs leading-snug text-(--lp-muted)">
                <span className="block font-semibold text-(--lp-ink)">{benefit}</span>
                {body}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <PillButton
            variant="primary"
            pending={pending}
            onClick={onEnroll}
            icon={<FingerprintPattern />}
            className="flex-1"
          >
            {confirmText}
          </PillButton>
          <PillButton variant="outline" disabled={pending} onClick={onSkip} className="sm:w-auto">
            {cancelText}
          </PillButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
