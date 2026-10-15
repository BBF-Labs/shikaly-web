"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import {
  AuthCard,
  AuthCenteredLayout,
  MfaForm,
  NoticeBanner,
  type TMfaCodeFactor,
} from "@/components/auth";
import { useMfaChallengeMutation, useMfaPasskeyOptionsMutation } from "@/hooks/use-auth";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { mapMfaError, ROUTES, useAuthStore, type MfaErrorDetail } from "@/lib";
import { authenticateWithPasskey, PasskeyError } from "@/lib/webauthn";

const EXPIRED_TICKET_ERROR: MfaErrorDetail = {
  status: "invalid",
  title: "This sign-in has expired",
  messages: ["Go back and sign in again to get a fresh check."],
};

/**
 * The second sign-in step. Answers the MFA ticket the login stored with a code-app code, a backup
 * code or a passkey, then stores the tokens and goes to the business portal.
 */
export default function MfaPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const mfaTicket = useAuthStore((state) => state.mfaTicket);
  const mfaAvailableFactors = useAuthStore((state) => state.mfaAvailableFactors);
  const setTokens = useAuthStore((state) => state.setTokens);
  const challenge = useMfaChallengeMutation();
  const passkeyOptions = useMfaPasskeyOptionsMutation();

  const [factor, setFactor] = useState<TMfaCodeFactor>("totp");
  const [localError, setLocalError] = useState<MfaErrorDetail | null>(null);
  const [passkeyPending, setPasskeyPending] = useState(false);

  // The store reads storage before hydration; the server can't, so gate what the factors change.
  const factors = hydrated ? mfaAvailableFactors : null;
  const passkeyAvailable = !factors || factors.includes("passkey");

  // Memoised on the error itself: `mapMfaError` mints a fresh support reference on every call.
  const requestError = useMemo(
    () => (challenge.error ? mapMfaError(challenge.error) : null),
    [challenge.error],
  );
  const error = localError ?? requestError;

  const finishSignIn = {
    onSuccess: (tokens: Parameters<typeof setTokens>[0]) => {
      setTokens(tokens);
      router.replace(ROUTES.PORTAL);
    },
  };

  const handleSubmit = (code: string, codeFactor: TMfaCodeFactor) => {
    if (!mfaTicket) {
      setLocalError(EXPIRED_TICKET_ERROR);
      return;
    }
    setLocalError(null);
    challenge.mutate({ mfa_ticket: mfaTicket, factor: codeFactor, code }, finishSignIn);
  };

  const handlePasskey = async () => {
    if (!mfaTicket) {
      setLocalError(EXPIRED_TICKET_ERROR);
      return;
    }
    setLocalError(null);
    challenge.reset();
    setPasskeyPending(true);
    try {
      const options = await passkeyOptions.mutateAsync(mfaTicket);
      const credential = await authenticateWithPasskey(options);
      challenge.mutate(
        { mfa_ticket: mfaTicket, factor: "passkey", code: null, credential },
        finishSignIn,
      );
    } catch (caught) {
      setLocalError(
        caught instanceof PasskeyError
          ? { status: "invalid", title: "Passkey didn't work", messages: [caught.message] }
          : mapMfaError(caught),
      );
    } finally {
      setPasskeyPending(false);
    }
  };

  return (
    <AuthCenteredLayout>
      <AuthCard>
        <MfaForm
          factor={factor}
          onFactorChange={(next) => {
            setLocalError(null);
            challenge.reset();
            setFactor(next);
          }}
          onSubmit={handleSubmit}
          onPasskey={handlePasskey}
          passkeyAvailable={passkeyAvailable}
          pending={challenge.isPending}
          passkeyPending={passkeyPending}
          error={error}
          helpHref={ROUTES.CONTACT}
        />
      </AuthCard>

      <NoticeBanner className="px-4 sm:items-center sm:rounded-full sm:text-[0.8125rem] sm:font-semibold">
        Too many wrong tries will pause sign-in on this account for a while.
      </NoticeBanner>
    </AuthCenteredLayout>
  );
}
