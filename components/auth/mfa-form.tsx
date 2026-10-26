"use client";

import { FingerprintPattern } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

import type { TVerificationChannel } from "@/interface";
import { otpSchema, recoveryCodeSchema, type MfaErrorDetail } from "@/lib";
import { maskIdentifier } from "@/lib/utils";

import { AuthHeading } from "./auth-heading";
import { FormField, TextInput } from "./form-field";
import { PillButton } from "./pill-button";
import { RequestErrorBanner } from "./notice-banner";
import { OtpCodeInput } from "./otp-code-input";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";

const CODE_LENGTH = 6;
const EASE = [0.23, 1, 0.32, 1] as const;

const resendLinkClass =
  "rounded-sm font-semibold text-(--lp-ink) underline decoration-2 underline-offset-4 outline-none hover:text-(--lp-letter-ember) focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:opacity-60";

export type TMfaCodeFactor = "totp" | "recovery_code";

export interface MfaFormProps {
  /** Which code the form asks for: the 6-digit OTP code, or a backup code. */
  factor: TMfaCodeFactor;
  onFactorChange: (factor: TMfaCodeFactor) => void;
  onSubmit: (code: string, factor: TMfaCodeFactor) => void;
  onPasskey: () => void;
  /** Hide the passkey option when the account has none. */
  passkeyAvailable?: boolean;
  /** Hide the backup code option when the account has none (e.g. signup flow). */
  backupCodeAvailable?: boolean;
  /** True when verifying a newly registered account. */
  isSignUp?: boolean;
  pending?: boolean;
  passkeyPending?: boolean;
  error?: MfaErrorDetail | null;
  helpHref: string;
  destinations?: { email?: string | null; sms?: string | null } | null;
  onResend?: (channel: TVerificationChannel) => void;
  resendIn?: number;
  resendPending?: boolean;
}

/** The sign-in second step: a 6-digit OTP code, backup code, or passkey. */
export function MfaForm({
  factor,
  onFactorChange,
  onSubmit,
  onPasskey,
  passkeyAvailable = true,
  backupCodeAvailable,
  isSignUp = false,
  pending,
  passkeyPending,
  error,
  helpHref,
  destinations,
  onResend,
  resendIn = 0,
  resendPending,
}: MfaFormProps) {
  const [otp, setOtp] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const showPasskey = !isSignUp && passkeyAvailable;
  const showBackupCode = !isSignUp && (backupCodeAvailable ?? true);
  const showAlternatives = showPasskey || showBackupCode;

  const switchFactor = () => {
    setValidationError(null);
    onFactorChange(factor === "totp" ? "recovery_code" : "totp");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed =
      factor === "totp"
        ? otpSchema.safeParse({ code: otp })
        : recoveryCodeSchema.safeParse({ code: backupCode });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Check the code and try again");
      return;
    }
    setValidationError(null);
    onSubmit(parsed.data.code, factor);
  };

  const actionText = isSignUp ? "verify your account" : "finish signing in";

  const description =
    factor === "totp" ? (
      destinations?.email && destinations?.sms ? (
        <>
          We sent a 6-digit code to both{" "}
          <span className="font-semibold text-(--lp-ink)">{maskIdentifier(destinations.email)}</span>{" "}
          and{" "}
          <span className="font-semibold text-(--lp-ink)">{maskIdentifier(destinations.sms)}</span>.
          Enter it to {actionText}.
        </>
      ) : destinations?.email ? (
        <>
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-(--lp-ink)">{maskIdentifier(destinations.email)}</span>.
          Enter it to {actionText}.
        </>
      ) : destinations?.sms ? (
        <>
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-(--lp-ink)">{maskIdentifier(destinations.sms)}</span>.
          Enter it to {actionText}.
        </>
      ) : (
        `We sent a 6-digit code to both your email and phone number. Enter it to ${actionText}.`
      )
    ) : (
      "Type one of the backup codes you saved when you set up sign-in checks."
    );

  return (
    <div className="flex flex-col">
      <AuthHeading
        title={isSignUp ? "Verify your account" : "One more quick check"}
        description={description}
        descriptionClassName="w-full leading-relaxed"
      />

      <form noValidate onSubmit={handleSubmit} className="mt-6 flex w-full flex-col gap-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={factor}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {factor === "totp" ? (
              <div className="flex w-full flex-col items-center gap-2">
                <OtpCodeInput
                  value={otp}
                  onChange={(value) => {
                    setOtp(value);
                    if (validationError) setValidationError(null);
                  }}
                  length={CODE_LENGTH}
                  invalid={!!validationError}
                  disabled={pending}
                  autoFocus
                  aria-label="6-number code from your code app"
                />
                {validationError && (
                  <p className="text-[16px] text-(--lp-danger)">{validationError}</p>
                )}
              </div>
            ) : (
              <FormField
                label="Backup code"
                htmlFor="backup-code"
                error={validationError ?? undefined}
              >
                <TextInput
                  id="backup-code"
                  autoComplete="one-time-code"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="XXXX-XXXX"
                  value={backupCode}
                  onChange={(event) => {
                    setBackupCode(event.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  invalid={!!validationError}
                  className="text-center font-display tracking-[0.2em] uppercase"
                  autoFocus
                />
              </FormField>
            )}
          </motion.div>
        </AnimatePresence>

        <RequestErrorBanner error={error} />

        <PillButton type="submit" arrow pending={pending}>
          {isSignUp ? "Verify & continue" : "Check and continue"}
        </PillButton>

        {factor === "totp" && onResend && (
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
                  disabled={resendPending}
                  onClick={() => onResend("sms")}
                  className={resendLinkClass}
                >
                  SMS
                </button>
                <span className="text-(--lp-muted)">or</span>
                <button
                  type="button"
                  disabled={resendPending}
                  onClick={() => onResend("email")}
                  className={resendLinkClass}
                >
                  Email
                </button>
              </span>
            )}
          </PromptLine>
        )}
      </form>

      {showAlternatives && (
        <>
          <TextDivider className="mt-7 mb-4">or try another way</TextDivider>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {showPasskey && (
              <PillButton
                variant="outline"
                size="md"
                icon={<FingerprintPattern />}
                pending={passkeyPending}
                onClick={onPasskey}
              >
                Use passkey
              </PillButton>
            )}
            {showBackupCode && (
              <PillButton
                variant="outline"
                size="md"
                className={showPasskey ? undefined : "sm:col-span-2"}
                onClick={switchFactor}
              >
                {factor === "totp" ? "Use a backup code" : "Use verification code"}
              </PillButton>
            )}
          </div>
        </>
      )}

      <PromptLine className="mt-7">
        {isSignUp ? (
          <>
            Having trouble receiving your code? <TextLink href={helpHref}>Get help</TextLink>
          </>
        ) : (
          <>
            Lost your phone and backup codes? <TextLink href={helpHref}>Get help getting back in</TextLink>
          </>
        )}
      </PromptLine>
    </div>
  );
}
