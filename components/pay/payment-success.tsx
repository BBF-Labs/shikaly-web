"use client";

import { Check } from "lucide-react";

import { useConfetti } from "@/hooks/use-confetti";

export interface PaymentSuccessProps {
  title?: string;
  message: string;
  children?: React.ReactNode;
}

/** The one success moment for every payment: a tick, a short line and a burst of confetti. */
export function PaymentSuccess({ title = "Payment received", message, children }: PaymentSuccessProps) {
  useConfetti(true);

  return (
    <div className="flex flex-col items-center gap-4 text-center" aria-live="polite">
      <span className="grid size-16 place-items-center rounded-full border-[1.5px] border-ink bg-forest text-white shadow-[3px_3px_0_var(--ink)]">
        <Check className="size-8" strokeWidth={3} aria-hidden="true" />
      </span>
      <div className="space-y-1.5">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <p className="text-sm text-stone">{message}</p>
      </div>
      {children}
    </div>
  );
}
