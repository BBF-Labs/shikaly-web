"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  AuthBrandPanel,
  AuthSplitLayout,
  MfaForm,
  NoticeBanner,
  StepList,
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
import {
  authenticateWithPasskey,
  getSafeRedirectUrl,
  mapMfaError,
  ONBOARDING,
  PasskeyError,
  ROUTES,
  useAuthStore,
  type MfaErrorDetail,
} from "@/lib";

const EXPIRED_TICKET_ERROR: MfaErrorDetail = {
  status: "invalid",
  title: "This sign-in has expired",
  messages: ["Go back and sign in again to get a fresh check."],
};

/**
 * The second sign-in step. Answers the MFA ticket the login stored with an OTP code, a backup
 * code or a passkey, then stores the tokens and goes to the business portal.
 */
function MfaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useIsHydrated();
  const mfaTicket = useAuthStore((state) => state.mfaTicket);
  const mfaAvailableFactors = useAuthStore((state) => state.mfaAvailableFactors);
  const mfaIdentifier = useAuthStore((state) => state.mfaIdentifier);
  const mfaPhone = useAuthStore((state) => state.mfaPhone);
  const setTokens = useAuthStore((state) => state.setTokens);
  const challenge = useMfaChallengeMutation();
  const passkeyOptions = useMfaPasskeyOptionsMutation();
  const sendVerification = useSendVerificationMutation();
  const cooldown = useCountdown();

  const redirectParam = searchParams.get("redirect");
  const safeRedirect = useMemo(() => getSafeRedirectUrl(redirectParam), [redirectParam]);

  const isSignUp =
    searchParams.get("signup") === "1" ||
    redirectParam === ROUTES.SIGN_UP_STORE ||
    redirectParam?.startsWith(`${ROUTES.SIGN_UP_STORE}?`) ||
    redirectParam?.startsWith(`${ROUTES.SIGN_UP_STORE}/`);

  const [factor, setFactor] = useState<TMfaCodeFactor>("totp");
  const [localError, setLocalError] = useState<MfaErrorDetail | null>(null);
  const [passkeyPending, setPasskeyPending] = useState(false);

  // The store reads storage before hydration; the server can't, so gate what the factors change.
  const factors = hydrated ? mfaAvailableFactors : null;
  const passkeyAvailable = !isSignUp && (!factors || factors.includes("passkey"));
  const backupCodeAvailable = !isSignUp && (!factors || factors.includes("recovery_code"));

  const destinations = useMemo(() => {
    if (!mfaIdentifier) return null;
    const isEmail = mfaIdentifier.includes("@");
    return {
      email: isEmail ? mfaIdentifier : null,
      sms: isEmail ? mfaPhone : mfaIdentifier,
    };
  }, [mfaIdentifier, mfaPhone]);

  // Memoised on the error itself: `mapMfaError` mints a fresh support reference on every call.
  const requestError = useMemo(
    () => (challenge.error ? mapMfaError(challenge.error) : null),
    [challenge.error],
  );
  const error = localError ?? requestError;

  const finishSignIn = {
    onSuccess: (tokens: Parameters<typeof setTokens>[0]) => {
      setTokens(tokens);
      router.replace(safeRedirect || (isSignUp ? ROUTES.SIGN_UP_STORE : ROUTES.PORTAL));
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
    if (!mfaTicket) return;
    sendVerification.mutate(
      { mfa_ticket: mfaTicket, channel },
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
        isSignUp ? (
          <AuthBrandPanel
            tone="forest"
            eyebrow="Step 2 of 3"
            title={
              <>
                Let&apos;s make sure <br className="hidden lg:block" />
                it&apos;s really you.
              </>
            }
          >
            <StepList steps={[...ONBOARDING.STEPS]} current={1} />
          </AuthBrandPanel>
        ) : (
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
            <p className="max-w-lg font-body text-base lg:text-lg leading-relaxed text-white/85">
              Kept safe with fingerprint sign-in, extra codes, and a list of every device you&apos;re
              signed in on.
            </p>
          </AuthBrandPanel>
        )
      }
    >
      <div className="flex w-full flex-col gap-4 my-auto">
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
          backupCodeAvailable={backupCodeAvailable}
          isSignUp={isSignUp}
          pending={challenge.isPending}
          passkeyPending={passkeyPending}
          error={error}
          helpHref={ROUTES.CONTACT}
          destinations={destinations}
          onResend={handleResend}
          resendIn={cooldown.secondsLeft}
          resendPending={sendVerification.isPending}
        />

        <NoticeBanner className="px-4 py-2 sm:items-center sm:rounded-full sm:text-[0.8125rem] sm:font-semibold">
          Too many wrong tries will pause sign-in on this account for a while.
        </NoticeBanner>
      </div>
    </AuthSplitLayout>
  );
}

export default function MfaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-sand-light dark:bg-background">
          <div className="size-8 animate-spin rounded-full border-2 border-forest border-t-transparent dark:border-mint" />
        </div>
      }
    >
      <MfaContent />
    </Suspense>
  );
}
