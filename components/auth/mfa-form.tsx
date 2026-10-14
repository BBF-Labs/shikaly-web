"use client";

import { FingerprintPattern, LockKeyhole } from "lucide-react";
import { useState } from "react";

import { otpSchema, recoveryCodeSchema, type MfaErrorDetail } from "@/lib";

import { AuthHeading } from "./auth-heading";
import { FormField, TextInput } from "./form-field";
import { IconBadge } from "./icon-badge";
import { RequestErrorBanner } from "./notice-banner";
import { OtpCodeInput } from "./otp-code-input";
import { PillButton } from "./pill-button";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";

const CODE_LENGTH = 6;

export type TMfaCodeFactor = "totp" | "recovery_code";

export interface MfaFormProps {
  /** Which code the form asks for: the code app's 6 digits, or a backup code. */
  factor: TMfaCodeFactor;
  onFactorChange: (factor: TMfaCodeFactor) => void;
  onSubmit: (code: string, factor: TMfaCodeFactor) => void;
  onPasskey: () => void;
  /** Hide the passkey option when the account has none. */
  passkeyAvailable?: boolean;
  pending?: boolean;
  passkeyPending?: boolean;
  error?: MfaErrorDetail | null;
  helpHref: string;
}

const COPY: Record<TMfaCodeFactor, { description: string; switchLabel: string }> = {
  totp: {
    description: "Type the 6-number code from your code app to finish signing in.",
    switchLabel: "Use a backup code",
  },
  recovery_code: {
    description: "Type one of the backup codes you saved when you set up sign-in checks.",
    switchLabel: "Use my code app",
  },
};

/** The sign-in second step: a code-app or backup code, or a passkey. */
export function MfaForm({
  factor,
  onFactorChange,
  onSubmit,
  onPasskey,
  passkeyAvailable = true,
  pending,
  passkeyPending,
  error,
  helpHref,
}: MfaFormProps) {
  const [otp, setOtp] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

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

  return (
    <div className="flex flex-col items-center">
      <IconBadge>
        <LockKeyhole strokeWidth={1.75} />
      </IconBadge>

      <AuthHeading
        align="center"
        className="mt-6 sm:mt-8"
        title="One more quick check"
        description={COPY[factor].description}
      />

      <form noValidate onSubmit={handleSubmit} className="mt-7 flex w-full flex-col gap-5">
        {factor === "totp" ? (
          <div className="flex flex-col items-center gap-2">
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
              className="bg-sand text-center font-display text-lg tracking-[0.2em] uppercase"
              autoFocus
            />
          </FormField>
        )}

        <RequestErrorBanner error={error} />

        <PillButton type="submit" arrow pending={pending}>
          Check and continue
        </PillButton>
      </form>

      <TextDivider className="mt-6 mb-4">or try another way</TextDivider>

      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {passkeyAvailable && (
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
        <PillButton
          variant="outline"
          size="md"
          onClick={switchFactor}
          className={passkeyAvailable ? undefined : "sm:col-span-2"}
        >
          {COPY[factor].switchLabel}
        </PillButton>
      </div>

      <PromptLine className="mt-6 text-sm">
        Lost your phone and backup codes? <TextLink href={helpHref}>Get help getting back in</TextLink>
      </PromptLine>
    </div>
  );
}
