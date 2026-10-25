"use client";

import { useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { getSafeRedirectUrl, ROUTES, useAuthStore } from "@/lib";
import { googleExchangeRequest } from "@/services/auth.service";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setTokens = useAuthStore((state) => state.setTokens);
  const processedRef = useRef(false);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const error = searchParams.get("error");
    const code = searchParams.get("code");
    const safeRedirect = getSafeRedirectUrl(searchParams.get("redirect"));

    const fail = (message: string) => {
      toast.error(message);
      router.replace(ROUTES.SIGN_IN);
    };

    if (error) {
      fail(error === "access_denied" ? "Google sign-in was cancelled." : "Google sign-in did not complete. Please try again.");
      return;
    }

    if (!code) {
      fail("Google sign-in did not complete. Please try again.");
      return;
    }

    window.history.replaceState(null, "", window.location.pathname);
    googleExchangeRequest(code)
      .then((tokens) => {
        setTokens({ access_token: tokens.access_token, refresh_token: tokens.refresh_token });
        toast.success("Signed in with Google successfully");
        router.replace(safeRedirect || ROUTES.PORTAL);
      })
      .catch(() => fail("Google sign-in could not be completed. Please try again."));
  }, [router, searchParams, setTokens]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand px-4 text-center text-charcoal">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-stone/20 shadow-md">
          <Loader2 className="h-6 w-6 animate-spin text-forest" />
        </div>
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-charcoal">Completing sign-in</h2>
          <p className="text-sm text-stone">Verifying your Google account and loading your workspace...</p>
        </div>
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-sand text-charcoal">
          <Loader2 className="h-6 w-6 animate-spin text-forest" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
