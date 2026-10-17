"use client";

import { FingerprintPattern } from "lucide-react";
import { useState } from "react";

import type { TVerificationChannel } from "@/interface";
import { otpSchema, recoveryCodeSchema, type MfaErrorDetail } from "@/lib";
import { maskIdentifier } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { AuthHeading } from "./auth-heading";
import { FormField } from "./form-field";
import { RequestErrorBanner } from "./notice-banner";
import { OtpCodeInput } from "./otp-code-input";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";

const CODE_LENGTH = 6;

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
          <span className="font-semibold text-charcoal">{maskIdentifier(destinations.email)}</span>{" "}
          and{" "}
          <span className="font-semibold text-charcoal">{maskIdentifier(destinations.sms)}</span>.
          Enter it to {actionText}.
        </>
      ) : destinations?.email ? (
        <>
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-charcoal">{maskIdentifier(destinations.email)}</span>.
          Enter it to {actionText}.
        </>
      ) : destinations?.sms ? (
        <>
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-charcoal">{maskIdentifier(destinations.sms)}</span>.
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
        descriptionClassName="w-full text-stone leading-relaxed"
      />

      <form noValidate onSubmit={handleSubmit} className="mt-4 sm:mt-5 flex w-full flex-col gap-3.5 sm:gap-4 lg:gap-3 xl:gap-3.5">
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
              <p className="font-body text-sm text-alert-ink">{validationError}</p>
            )}
          </div>
        ) : (
          <FormField label="Backup code" htmlFor="backup-code" error={validationError ?? undefined}>
            <Input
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
              aria-invalid={!!validationError}
              className="bg-sand text-center font-display text-lg tracking-[0.2em] uppercase h-11 sm:h-12 lg:h-10.5 xl:h-11.5"
              autoFocus
            />
          </FormField>
        )}

        <RequestErrorBanner error={error} />

        <Button
          type="submit"
          variant="accent"
          arrow
          pending={pending}
          className="h-11 text-[0.9375rem] sm:h-12 sm:text-base lg:h-10.5 xl:h-11.5 w-full"
        >
          {isSignUp ? "Verify & continue" : "Check and continue"}
        </Button>

        {factor === "totp" && onResend && (
          <PromptLine className="text-xs sm:text-sm">
            Didn&apos;t get a code?{" "}
            {resendIn > 0 ? (
              <span className="font-semibold text-charcoal tabular-nums">
                Send a new code in 0:{String(resendIn).padStart(2, "0")}
              </span>
            ) : (
              <span className="inline-flex flex-wrap items-center justify-center gap-1.5 font-semibold">
                Request new code via{" "}
                <Button
                  type="button"
                  variant="link"
                  disabled={resendPending}
                  onClick={() => onResend("sms")}
                  className="h-auto p-0 text-xs sm:text-sm font-semibold text-ember hover:text-ember underline"
                >
                  SMS
                </Button>
                <span className="text-stone">or</span>
                <Button
                  type="button"
                  variant="link"
                  disabled={resendPending}
                  onClick={() => onResend("email")}
                  className="h-auto p-0 text-xs sm:text-sm font-semibold text-ember hover:text-ember underline"
                >
                  Email
                </Button>
              </span>
            )}
          </PromptLine>
        )}
      </form>

      {showAlternatives && (
        <>
          <TextDivider className="my-2.5 sm:my-3.5 lg:my-2 xl:my-2.5 text-xs sm:text-sm">or try another way</TextDivider>

          <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
            {showPasskey && (
              <Button
                variant="outline"
                size="default"
                className="h-11 text-[0.9375rem] sm:h-12 sm:text-base lg:h-10.5 xl:h-11.5"
                icon={<FingerprintPattern />}
                pending={passkeyPending}
                onClick={onPasskey}
              >
                Use passkey
              </Button>
            )}
            {showBackupCode && (
              <Button
                variant="outline"
                size="default"
                className={showPasskey ? "h-11 text-[0.9375rem] sm:h-12 sm:text-base lg:h-10.5 xl:h-11.5" : "sm:col-span-2 h-11 text-[0.9375rem] sm:h-12 sm:text-base lg:h-10.5 xl:h-11.5"}
                onClick={switchFactor}
              >
                {factor === "totp" ? "Use a backup code" : "Use verification code"}
              </Button>
            )}
          </div>
        </>
      )}

      <PromptLine className="mt-4 sm:mt-5 text-xs sm:text-sm">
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
