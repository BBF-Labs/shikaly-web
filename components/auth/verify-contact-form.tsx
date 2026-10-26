"use client";

import { FingerprintPattern, LockKeyhole } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

import type { TVerificationChannel } from "@/interface";
import { otpSchema } from "@/lib";
import { maskIdentifier } from "@/lib/utils";

import { AuthHeading } from "./auth-heading";
import { IconBadge } from "./icon-badge";
import { PillButton } from "./pill-button";
import { RequestErrorBanner } from "./notice-banner";
import { OtpCodeInput } from "./otp-code-input";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";

const EASE = [0.23, 1, 0.32, 1] as const;

const resendLinkClass =
  "rounded-sm font-semibold text-(--lp-ink) underline decoration-2 underline-offset-4 outline-none hover:text-(--lp-letter-ember) focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:opacity-60";

const CODE_LENGTH = 6;

export interface VerifyContactFormProps {
  /** Where each channel sends to, as the person typed it; null hides that channel. */
  destinations?: { email: string | null; sms: string | null } | null;
  onSubmit: (code: string) => void;
  onResend: (channel: TVerificationChannel) => void;
  onPasskey?: () => void;
  onBackupCode?: () => void;
  passkeyAvailable?: boolean;
  passkeyPending?: boolean;
  /** Seconds until a new code can be sent; 0 when it can. */
  resendIn: number;
  pending?: boolean;
  resendPending?: boolean;
  error?: { title: string; messages: string[] } | null;
  helpHref?: string;
}

/** Sign-up step 2: the 6-digit code sent by email and SMS. Submits itself on the last digit. */
export function VerifyContactForm({
  destinations,
  onSubmit,
  onResend,
  onPasskey,
  onBackupCode,
  passkeyAvailable = true,
  passkeyPending,
  resendIn,
  pending,
  resendPending,
  error,
  helpHref,
}: VerifyContactFormProps) {
  const [code, setCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const submit = (value: string) => {
    const parsed = otpSchema.safeParse({ code: value });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Check the code and try again");
      return;
    }
    setValidationError(null);
    onSubmit(parsed.data.code);
  };

  const description =
    destinations?.email && destinations?.sms ? (
      <>
        We sent a 6-digit code to both{" "}
        <span className="font-semibold text-(--lp-ink)">{maskIdentifier(destinations.email)}</span>{" "}
        and{" "}
        <span className="font-semibold text-(--lp-ink)">{maskIdentifier(destinations.sms)}</span>.
        It works for 10 minutes.
      </>
    ) : destinations?.email || destinations?.sms ? (
      <>
        We sent a 6-digit code to{" "}
        <span className="font-semibold text-(--lp-ink)">
          {maskIdentifier((destinations?.email ?? destinations?.sms)!)}
        </span>. It works for 10 minutes.
      </>
    ) : (
      "We sent a 6-digit code to both your email and phone number. It works for 10 minutes."
    );

  return (
    <div className="flex flex-col items-center">
      <IconBadge>
        <LockKeyhole strokeWidth={1.75} />
      </IconBadge>

      <AuthHeading
        align="center"
        className="mt-6 w-full"
        descriptionClassName="w-full leading-relaxed"
        title="One more quick check"
        description={description}
      />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit(code);
        }}
        className="mt-7 flex w-full flex-col gap-5"
      >
        <div className="flex w-full flex-col items-center gap-2">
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
            aria-label="6-digit verification code"
          />
          <AnimatePresence initial={false}>
            {validationError && (
              <motion.p
                key="validation"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="text-[16px] text-(--lp-danger)"
              >
                {validationError}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <RequestErrorBanner error={error} />

        <PillButton type="submit" arrow pending={pending}>
          Check and continue
        </PillButton>

        <PromptLine>
          Didn&apos;t get a code?{" "}
          {resendIn > 0 ? (
            <span className="font-semibold text-(--lp-ink) tabular-nums">
              Send a new code in 0:{String(resendIn).padStart(2, "0")}
            </span>
          ) : (
            <span className="inline-flex flex-wrap items-center justify-center gap-1.5 font-semibold">
              Request new code via{" "}
              <button
                type="button"
                onClick={() => onResend("sms")}
                disabled={resendPending}
                className={resendLinkClass}
              >
                SMS
              </button>
              <span className="text-(--lp-muted)">or</span>
              <button
                type="button"
                onClick={() => onResend("email")}
                disabled={resendPending}
                className={resendLinkClass}
              >
                Email
              </button>
            </span>
          )}
        </PromptLine>
      </form>

      {(onPasskey || onBackupCode) && (
        <>
          <TextDivider className="mt-7 mb-4">or try another way</TextDivider>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {onPasskey && (
              <PillButton
                variant="outline"
                size="md"
                icon={<FingerprintPattern />}
                pending={passkeyPending}
                onClick={onPasskey}
                disabled={!passkeyAvailable && !onPasskey}
              >
                Use passkey
              </PillButton>
            )}
            {onBackupCode && (
              <PillButton variant="outline" size="md" onClick={onBackupCode}>
                Use a backup code
              </PillButton>
            )}
          </div>
        </>
      )}

      {helpHref && (
        <PromptLine className="mt-7">
          Having trouble receiving your code?{" "}
          <TextLink href={helpHref}>Get help</TextLink>
        </PromptLine>
      )}
    </div>
  );
}
