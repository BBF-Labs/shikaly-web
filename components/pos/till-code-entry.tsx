"use client";

import { KeyRound, ScanLine } from "lucide-react";

import { AuthCard, AuthHeading, FormField, NoticeBanner, PillButton, TextInput } from "@/components/auth";
import { formatPairingCode, isCompletePairingCode, PAIRING_CODE_LENGTH } from "@/lib";

export interface TillCodeEntryProps {
  code: string;
  onCodeChange: (code: string) => void;
  onSubmit: () => void;
  pending: boolean;
  error: string | null;
  notice?: string | null;
}

/** Step 1 of pairing: the one-time code from the dashboard's "Pair till". */
export function TillCodeEntry({ code, onCodeChange, onSubmit, pending, error, notice }: TillCodeEntryProps) {
  const complete = isCompletePairingCode(code);
  return (
    <AuthCard className="flex flex-col gap-6">
      <AuthHeading
        title="Pair this till"
        description="On the dashboard, open Devices and choose Pair till. Type the 8-character code here, or scan its QR with this device."
        descriptionClassName="max-w-md"
      />
      {notice && <NoticeBanner title="This till was unpaired">{notice}</NoticeBanner>}
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (complete && !pending) onSubmit();
        }}
      >
        <FormField label="Pairing code" htmlFor="till-pairing-code" error={error ?? undefined}>
          <TextInput
            id="till-pairing-code"
            value={formatPairingCode(code)}
            onChange={(event) => onCodeChange(event.target.value)}
            autoComplete="one-time-code"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            maxLength={PAIRING_CODE_LENGTH + 1}
            placeholder="ABCD-2345"
            invalid={!!error}
            className="text-center font-mono text-[28px] tracking-[0.2em] uppercase"
            autoFocus
          />
        </FormField>
        <PillButton type="submit" pending={pending} disabled={!complete} icon={<KeyRound />}>
          Continue
        </PillButton>
      </form>
      <p className="flex items-center gap-2 text-[15px] text-(--lp-muted)">
        <ScanLine className="size-4 shrink-0" aria-hidden="true" />
        Scanning the QR opens this page with the code filled in.
      </p>
    </AuthCard>
  );
}
