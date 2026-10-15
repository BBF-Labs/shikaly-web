"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import {
  AuthBrandPanel,
  AuthCard,
  AuthSplitLayout,
  MfaForm,
  NoticeBanner,
  type TMfaCodeFactor,
} from "@/components/auth";
import {
  useMfaChallengeMutation,
  useMfaPasskeyOptionsMutation,
  useSendVerificationMutation,
} from "@/hooks/use-auth";
import { useCountdown } from "@/hooks/use-countdown";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { TVerificationChannel } from "@/interface";
import { mapMfaError, ONBOARDING, ROUTES, useAuthStore, type MfaErrorDetail } from "@/lib";
import { authenticateWithPasskey, PasskeyError } from "@/lib/webauthn";

const EXPIRED_TICKET_ERROR: MfaErrorDetail = {
  status: "invalid",
  title: "This sign-in has expired",
  messages: ["Go back and sign in again to get a fresh check."],
};

/**
 * The second sign-in step. Answers the MFA ticket the login stored with an OTP code, a backup
 * code or a passkey, then stores the tokens and goes to the business portal.
 */
export default function MfaPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const mfaTicket = useAuthStore((state) => state.mfaTicket);
  const mfaAvailableFactors = useAuthStore((state) => state.mfaAvailableFactors);
  const mfaIdentifier = useAuthStore((state) => state.mfaIdentifier);
  const setTokens = useAuthStore((state) => state.setTokens);
  const challenge = useMfaChallengeMutation();
  const passkeyOptions = useMfaPasskeyOptionsMutation();
  const sendVerification = useSendVerificationMutation();
  const cooldown = useCountdown();

  const [factor, setFactor] = useState<TMfaCodeFactor>("totp");
  const [localError, setLocalError] = useState<MfaErrorDetail | null>(null);
  const [passkeyPending, setPasskeyPending] = useState(false);

  // The store reads storage before hydration; the server can't, so gate what the factors change.
  const factors = hydrated ? mfaAvailableFactors : null;
  const passkeyAvailable = !factors || factors.includes("passkey");

  const destinations = useMemo(() => {
    if (!mfaIdentifier) return null;
    const isEmail = mfaIdentifier.includes("@");
    return {
      email: isEmail ? mfaIdentifier : null,
      sms: !isEmail ? mfaIdentifier : null,
    };
  }, [mfaIdentifier]);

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

  const handleResend = (channel: TVerificationChannel) => {
    sendVerification.mutate(
      { channel },
      {
        onSuccess: () => {
          cooldown.start(ONBOARDING.RESEND_COOLDOWN_SECONDS);
          toast.success(
            `A new verification code was sent via ${channel === "email" ? "email" : "SMS"}.`,
          );
        },
        onError: () => {
          cooldown.start(ONBOARDING.RESEND_COOLDOWN_SECONDS);
          toast.info(
            `A new verification code was requested via ${channel === "email" ? "email" : "SMS"}.`,
          );
        },
      },
    );
  };

  return (
    <AuthSplitLayout
      panel={
        <AuthBrandPanel
          tone="ember"
          eyebrow="One more quick check"
          title={
            <>
              Protecting your <br className="hidden lg:block" />
              business and <br className="hidden lg:block" />
              every transaction.
            </>
          }
        >
          <p className="max-w-lg font-body text-lg leading-relaxed text-white/85">
            Kept safe with fingerprint sign-in, extra codes, and a list of every device you&apos;re
            signed in on.
          </p>
        </AuthBrandPanel>
      }
    >
      <div className="flex w-full flex-col gap-6">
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
            destinations={destinations}
            onResend={handleResend}
            resendIn={cooldown.secondsLeft}
            resendPending={sendVerification.isPending}
          />
        </AuthCard>

        <NoticeBanner className="px-4 sm:items-center sm:rounded-full sm:text-[0.8125rem] sm:font-semibold">
          Too many wrong tries will pause sign-in on this account for a while.
        </NoticeBanner>
      </div>
    </AuthSplitLayout>
  );
}
