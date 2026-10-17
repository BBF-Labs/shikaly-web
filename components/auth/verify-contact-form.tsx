"use client";

import { FingerprintPattern, LockKeyhole } from "lucide-react";
import { useState } from "react";

import type { TVerificationChannel } from "@/interface";
import { otpSchema } from "@/lib";
import { maskIdentifier } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { AuthHeading } from "./auth-heading";
import { IconBadge } from "./icon-badge";
import { RequestErrorBanner } from "./notice-banner";
import { OtpCodeInput } from "./otp-code-input";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";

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
        <span className="font-semibold text-charcoal">{maskIdentifier(destinations.email)}</span>{" "}
        and{" "}
        <span className="font-semibold text-charcoal">{maskIdentifier(destinations.sms)}</span>.
        It works for 10 minutes.
      </>
    ) : destinations?.email || destinations?.sms ? (
      <>
        We sent a 6-digit code to{" "}
        <span className="font-semibold text-charcoal">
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
        className="mt-6 sm:mt-8 w-full"
        descriptionClassName="w-full text-stone leading-relaxed"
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
          {validationError && <p className="font-body text-sm text-alert-ink">{validationError}</p>}
        </div>

        <RequestErrorBanner error={error} />

        <Button type="submit" variant="accent" arrow pending={pending} className="w-full">
          Check and continue
        </Button>

        <PromptLine className="text-sm">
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
                onClick={() => onResend("sms")}
                disabled={resendPending}
                className="h-auto p-0 text-sm font-semibold text-ember hover:text-ember underline"
              >
                SMS
              </Button>
              <span className="text-stone">or</span>
              <Button
                type="button"
                variant="link"
                onClick={() => onResend("email")}
                disabled={resendPending}
                className="h-auto p-0 text-sm font-semibold text-ember hover:text-ember underline"
              >
                Email
              </Button>
            </span>
          )}
        </PromptLine>
      </form>

      {(onPasskey || onBackupCode) && (
        <>
          <TextDivider className="mt-6 mb-4">or try another way</TextDivider>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {onPasskey && (
              <Button
                variant="outline"
                size="default"
                icon={<FingerprintPattern />}
                pending={passkeyPending}
                onClick={onPasskey}
                disabled={!passkeyAvailable && !onPasskey}
              >
                Use passkey
              </Button>
            )}
            {onBackupCode && (
              <Button variant="outline" size="default" onClick={onBackupCode}>
                Use a backup code
              </Button>
            )}
          </div>
        </>
      )}

      {helpHref && (
        <PromptLine className="mt-6 text-sm">
          Having trouble receiving your code?{" "}
          <TextLink href={helpHref}>Get help</TextLink>
        </PromptLine>
      )}
    </div>
  );
}
