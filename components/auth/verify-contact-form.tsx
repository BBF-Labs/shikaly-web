"use client";

import { Mail, MessageSquareText } from "lucide-react";
import { useState } from "react";

import type { TVerificationChannel } from "@/interface";
import { otpSchema } from "@/lib";
import { cn, maskIdentifier } from "@/lib/utils";

import { AuthHeading } from "./auth-heading";
import { RequestErrorBanner } from "./notice-banner";
import { OtpCodeInput } from "./otp-code-input";
import { PillButton } from "./pill-button";
import { PromptLine } from "./text-link";

const CODE_LENGTH = 6;

const CHANNELS: { value: TVerificationChannel; label: string; icon: React.ReactNode }[] = [
  { value: "email", label: "Email", icon: <Mail /> },
  { value: "sms", label: "SMS", icon: <MessageSquareText /> },
];

export interface VerifyContactFormProps {
  /** Where each channel sends to, as the person typed it; null hides that channel. */
  destinations: Record<TVerificationChannel, string | null>;
  channel: TVerificationChannel;
  onChannelChange: (channel: TVerificationChannel) => void;
  onSubmit: (code: string) => void;
  onResend: () => void;
  /** Seconds until a new code can be sent; 0 when it can. */
  resendIn: number;
  pending?: boolean;
  resendPending?: boolean;
  error?: { title: string; messages: string[] } | null;
}

/** Sign-up step 2: the 6-digit code sent by email or SMS. Submits itself on the last digit. */
export function VerifyContactForm({
  destinations,
  channel,
  onChannelChange,
  onSubmit,
  onResend,
  resendIn,
  pending,
  resendPending,
  error,
}: VerifyContactFormProps) {
  const [code, setCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const destination = destinations[channel];

  const submit = (value: string) => {
    const parsed = otpSchema.safeParse({ code: value });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Check the code and try again");
      return;
    }
    setValidationError(null);
    onSubmit(parsed.data.code);
  };

  return (
    <div className="flex flex-col">
      <AuthHeading
        title="Check your messages"
        description={
          destination ? (
            <>
              We sent a 6-digit code to{" "}
              <span className="font-semibold text-charcoal">{maskIdentifier(destination)}</span>.
              It works for 10 minutes.
            </>
          ) : (
            "We sent you a 6-digit code. It works for 10 minutes."
          )
        }
      />

      <div
        role="radiogroup"
        aria-label="Where to send the code"
        className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-white p-1 ring-1 ring-charcoal/5 lg:mt-5"
      >
        {CHANNELS.map((option) => {
          const active = option.value === channel;
          const available = !!destinations[option.value];
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={!available}
              onClick={() => {
                setCode("");
                setValidationError(null);
                onChannelChange(option.value);
              }}
              className={cn(
                "pressable flex h-10 items-center justify-center gap-2 rounded-full font-body text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ember/40 disabled:opacity-40 [&_svg]:size-4",
                active ? "bg-charcoal text-white" : "text-stone hover:text-charcoal",
              )}
            >
              {option.icon}
              {option.label}
            </button>
          );
        })}
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(code);
        }}
        className="mt-6 flex flex-col gap-5 lg:mt-5"
      >
        <div className="flex flex-col items-center gap-2">
          <OtpCodeInput
            value={code}
            onChange={(value) => {
              setCode(value);
              if (validationError) setValidationError(null);
            }}
            onComplete={submit}
            length={CODE_LENGTH}
            invalid={!!validationError || !!error}
            disabled={pending}
            autoFocus
            aria-label={`6-digit code sent by ${channel === "email" ? "email" : "SMS"}`}
          />
          {validationError && <p className="font-body text-sm text-alert-ink">{validationError}</p>}
        </div>

        <RequestErrorBanner error={error} />

        <PillButton type="submit" arrow pending={pending}>
          Confirm and continue
        </PillButton>
      </form>

      <PromptLine className="mt-5 text-sm">
        Didn&apos;t get it?{" "}
        {resendIn > 0 ? (
          <span className="font-semibold text-charcoal tabular-nums">
            Send a new code in 0:{String(resendIn).padStart(2, "0")}
          </span>
        ) : (
          <button
            type="button"
            onClick={onResend}
            disabled={resendPending}
            className="rounded-sm font-semibold text-ember underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ember/40 disabled:opacity-60"
          >
            {resendPending ? "Sending…" : "Send a new code"}
          </button>
        )}
      </PromptLine>
    </div>
  );
}
