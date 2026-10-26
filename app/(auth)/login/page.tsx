"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { AuthBrandPanel, AuthSplitLayout, LoginForm } from "@/components/auth";
import {
  useLoginMutation,
  usePasskeyLoginMutation,
  usePasskeyOptionsMutation,
} from "@/hooks/use-auth";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { IMfaPending, TLoginResult } from "@/interface";
import {
  authenticateWithPasskey,
  AUTH_ENDPOINTS,
  getSafeRedirectUrl,
  mapLoginError,
  parseAvailableFactors,
  PasskeyError,
  ROUTES,
  useAuthStore,
  type LoginErrorDetail,
  type LoginValues,
} from "@/lib";
import { CONFIG } from "@/utils/config";

function needsMfa(result: TLoginResult): result is IMfaPending {
  return "mfa_ticket" in result && !!result.mfa_ticket;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setTokens = useAuthStore((state) => state.setTokens);
  const setMfaTicket = useAuthStore((state) => state.setMfaTicket);
  const login = useLoginMutation();
  const passkeyOptions = usePasskeyOptionsMutation();
  const passkeyLogin = usePasskeyLoginMutation();

  const [passkeyPending, setPasskeyPending] = useState(false);
  const [passkeyError, setPasskeyError] = useState<LoginErrorDetail | null>(null);

  const redirectParam = searchParams.get("redirect");
  const isExpired = searchParams.get("expired") === "1";
  const safeRedirect = useMemo(() => getSafeRedirectUrl(redirectParam), [redirectParam]);

  const hasNotifiedExpiry = useRef(false);
  useEffect(() => {
    if (isExpired && !hasNotifiedExpiry.current) {
      hasNotifiedExpiry.current = true;
      toast.error("Your session has expired. Please sign in again.");
    }
  }, [isExpired]);

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace(safeRedirect || ROUTES.PORTAL);
    }
  }, [hydrated, isAuthenticated, router, safeRedirect]);

  // Memoised on the error itself: `mapLoginError` mints a fresh support reference on every call.
  const loginError = useMemo(() => (login.error ? mapLoginError(login.error) : null), [login.error]);
  const error = passkeyError ?? loginError;

  const handleSubmit = (values: LoginValues) => {
    setPasskeyError(null);
    login.mutate(values, {
      onSuccess: (result) => {
        if (needsMfa(result)) {
          setMfaTicket(
            result.mfa_ticket,
            parseAvailableFactors(result.available_factors),
            values.identifier,
          );
          const mfaTarget = safeRedirect
            ? `${ROUTES.MFA}?redirect=${encodeURIComponent(safeRedirect)}`
            : ROUTES.MFA;
          router.push(mfaTarget);
          return;
        }
        setTokens(result);
        router.replace(safeRedirect || ROUTES.PORTAL);
      },
    });
  };

  const handlePasskeySignIn = async (identifier?: string) => {
    setPasskeyError(null);
    login.reset();
    setPasskeyPending(true);

    try {
      const optionsRes = await passkeyOptions.mutateAsync(identifier);
      const assertion = await authenticateWithPasskey(optionsRes.options);
      const result = await passkeyLogin.mutateAsync({
        challenge_ticket: optionsRes.challenge_ticket,
        credential: assertion,
      });

      if (needsMfa(result as unknown as TLoginResult)) {
        setMfaTicket(
          (result as unknown as IMfaPending).mfa_ticket,
          parseAvailableFactors((result as unknown as IMfaPending).available_factors),
          identifier,
        );
        const mfaTarget = safeRedirect
          ? `${ROUTES.MFA}?redirect=${encodeURIComponent(safeRedirect)}`
          : ROUTES.MFA;
        router.push(mfaTarget);
        return;
      }

      setTokens(result);
      toast.success("Signed in with passkey.");
      router.replace(safeRedirect || ROUTES.PORTAL);
    } catch (caught) {
      if (caught instanceof PasskeyError) {
        if (caught.reason === "cancelled") {
          toast.info("Passkey sign-in was cancelled.");
        } else {
          toast.error(caught.message);
          setPasskeyError({
            status: "invalid",
            title: "Passkey sign-in failed",
            messages: [caught.message],
          });
        }
      } else {
        setPasskeyError(mapLoginError(caught));
      }
    } finally {
      setPasskeyPending(false);
    }
  };

  // Guard: Not hydrated or already signed in -> Zero flash of login form while redirecting
  if (!hydrated || isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sand-light dark:bg-background">
        <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
      </div>
    );
  }

  return (
    <AuthSplitLayout
      panel={
        <AuthBrandPanel
          tone="ember"
          scene="signin"
          eyebrow="One account for everything"
          title={
            <>
              One sign‑in for Shikaly,{" "}
              <br className="hidden lg:block" />
              <span className="underline underline-offset-[0.12em]">Qz</span> and every{" "}
              <br className="hidden lg:block" />
              BetaForge app.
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
      <LoginForm
        onSubmit={handleSubmit}
        onPasskeySignIn={handlePasskeySignIn}
        pending={login.isPending}
        passkeyPending={passkeyPending}
        error={error}
        forgotPasswordHref={ROUTES.FORGOT_PASSWORD}
        cashierSignInHref={ROUTES.CASHIER_PIN_SIGN_IN}
        signUpHref={ROUTES.SIGN_UP}
        googleHref={`${CONFIG.API_BASE_URL}${AUTH_ENDPOINTS.googleRedirect}`}
      />
    </AuthSplitLayout>
  );
}

/**
 * Sign-in. A login that needs a second step stores the MFA ticket and moves to `/verify`;
 * one that doesn't stores the tokens and resumes work at the redirect URL or business portal.
 */
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-sand-light dark:bg-background">
          <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
