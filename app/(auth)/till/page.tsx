"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { AuthChapter } from "@/components/auth";
import { TillBootstrapProgress, TillClaimConfirm, TillCodeEntry, TillSignIn } from "@/components/pos";
import { useCountdown } from "@/hooks/use-countdown";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflinePin } from "@/hooks/use-offline-pin";
import {
  useClaimTillMutation,
  useTillBootstrap,
  useTillClaimPreviewMutation,
  useTillIdentity,
  useTillPinLoginMutation,
  useTillRefresh,
} from "@/hooks/use-till";
import type { ITillClaimPreview, ITillIdentity, TTillSection } from "@/interface";
import {
  API_ERROR_CODES,
  appendPinDigit,
  clearOfflinePinFailures,
  clearPinLockout,
  clearSessionQueries,
  DEFAULT_PHONE_REGION,
  describeRequestError,
  getErrorCode,
  isCompletePin,
  isValidPhone,
  listStaffProfiles,
  listTillSections,
  mapPinLoginFailure,
  normalizePairingCode,
  OFFLINE_SIGN_IN_COPY,
  PIN_RULES,
  pinLockoutSecondsLeft,
  queryKeys,
  recordOfflinePinFailure,
  recordPinLockout,
  ROUTES,
  STORAGE_KEYS,
  TILL_SECTIONS,
  toE164,
  useAuthStore,
  useScopeStore,
  useTillStore,
  wrongOfflinePinMessage,
  type IStaffProfile,
  type TOfflinePinFailures,
  type TPinLockouts,
} from "@/lib";

type TPairStep = "code" | "confirm" | "bootstrap";

const NO_LOCKOUTS: TPinLockouts = {};
const NO_FAILURES: TOfflinePinFailures = {};

function describeClaimError(error: unknown): string {
  switch (getErrorCode(error)) {
    case API_ERROR_CODES.PAIRING_CODE_INVALID:
      return "That code isn't right. Check it on the dashboard and try again.";
    case API_ERROR_CODES.PAIRING_CODE_USED:
      return "That code has already paired a till. Get a new one from the dashboard.";
    case API_ERROR_CODES.PAIRING_CODE_EXPIRED:
      return "That code has expired. Codes last 10 minutes; get a new one from the dashboard.";
    case API_ERROR_CODES.PLAN_LIMIT_REACHED:
      return "This business has reached its plan's till limit. An owner can upgrade or revoke an old till.";
    default:
      return describeRequestError(error);
  }
}

function toIdentity(result: Awaited<ReturnType<ReturnType<typeof useClaimTillMutation>["mutateAsync"]>>): ITillIdentity {
  return {
    device_id: result.device.id,
    device_token: result.device_token,
    name: result.device.name,
    business_id: result.business.id,
    business_name: result.business.name ?? "Your business",
    business_logo_url: result.business.logo_url,
    currency: result.business.currency,
    country_code: result.business.country_code,
    branch_id: result.branch.id,
    branch_name: result.branch.name,
    paired_at: result.device.registered_at ?? new Date().toISOString(),
    offline_salt: result.offline_salt ?? null,
  };
}

async function firstMissingSection(): Promise<TTillSection | null> {
  const saved = new Set((await listTillSections()).map((section) => section.section));
  return TILL_SECTIONS.find(({ section }) => !saved.has(section))?.section ?? null;
}

/**
 * The till, with no account login: pair with a one-time code, download the till's data into
 * IndexedDB, then a cashier signs in with phone and PIN. A paired till opens straight on sign-in.
 */
function TillScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const online = useNetworkStatus();
  const { status, identity, resolved } = useTillIdentity();
  const pairTill = useTillStore((state) => state.pair);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const setTokens = useAuthStore((state) => state.setTokens);
  const startOfflineSession = useAuthStore((state) => state.startOfflineSession);
  const offlinePin = useOfflinePin();
  const [checkingOffline, setCheckingOffline] = useState(false);
  const [offlineFailures, setOfflineFailures] = useLocalStorage<TOfflinePinFailures>(STORAGE_KEYS.POS_OFFLINE_PIN_FAILURES, NO_FAILURES);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const setBranchId = useScopeStore((state) => state.setBranchId);

  const preview = useTillClaimPreviewMutation();
  const claim = useClaimTillMutation();
  const bootstrap = useTillBootstrap();
  const pinLogin = useTillPinLoginMutation();

  const [code, setCode] = useState(() => normalizePairingCode(params.get("code") ?? ""));
  const [step, setStep] = useState<TPairStep>("code");
  const [claimPreview, setClaimPreview] = useState<ITillClaimPreview | null>(null);
  const [resumeFrom, setResumeFrom] = useState<TTillSection | null | undefined>(undefined);

  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<IStaffProfile[]>([]);
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [shakeSignal, setShakeSignal] = useState(0);
  const [lockouts, setLockouts] = useLocalStorage<TPinLockouts>(STORAGE_KEYS.POS_PIN_LOCKED_UNTIL, NO_LOCKOUTS);
  const lockout = useCountdown();
  const startLockout = lockout.start;

  const region = identity?.country_code || DEFAULT_PHONE_REGION;
  const e164 = toE164(phone, region);

  // A paired till whose download was cut off resumes where it stopped before anyone signs in.
  useEffect(() => {
    if (status !== "paired" || resumeFrom !== undefined || bootstrap.running) return;
    let active = true;
    void firstMissingSection()
      .catch(() => null)
      .then((missing) => {
        if (active) setResumeFrom(missing);
      });
    return () => {
      active = false;
    };
  }, [status, resumeFrom, bootstrap.running]);

  const needsBootstrap = status === "paired" && !!resumeFrom;
  const runBootstrap = bootstrap.run;
  useEffect(() => {
    if (!needsBootstrap || !identity || !resumeFrom || bootstrap.running || !online) return;
    void runBootstrap(identity.device_token, resumeFrom).then((ok) => {
      if (ok) setResumeFrom(null);
    });
    // Runs once per resume point; a failure waits for the Retry button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsBootstrap, identity, resumeFrom, online]);

  const bootstrapped = status === "paired" && resumeFrom === null;
  const sessionOpen = hydrated && isAuthenticated && !locked;

  const { staffVersion } = useTillRefresh(bootstrapped && online);

  useEffect(() => {
    if (bootstrapped && sessionOpen) router.replace(ROUTES.POS);
  }, [bootstrapped, sessionOpen, router]);

  // The staff list follows the till's stored roster: after a refresh rewrites it, on reconnect and on focus.
  useEffect(() => {
    if (!bootstrapped) return;
    let active = true;
    const load = () => {
      void listTillSections()
        .then((sections) => {
          if (active) setProfiles(listStaffProfiles(sections));
        })
        .catch(() => undefined);
    };
    load();
    window.addEventListener("online", load);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.removeEventListener("online", load);
      window.removeEventListener("focus", load);
    };
  }, [bootstrapped, staffVersion]);

  useEffect(() => {
    startLockout(pinLockoutSecondsLeft(lockouts, e164, Date.now()));
  }, [lockouts, e164, startLockout]);

  const handlePreview = () => {
    preview.mutate(code, {
      onSuccess: (result) => {
        setClaimPreview(result);
        setStep("confirm");
      },
    });
  };

  const handleClaim = () => {
    claim.mutate(
      { code, device_name: claimPreview?.till_name ?? null, platform: "web" },
      {
        onSuccess: async (result) => {
          const next = toIdentity(result);
          // A new pairing never inherits the previous cashier's session.
          useAuthStore.getState().clearAuth();
          clearSessionQueries(queryClient);
          setStep("bootstrap");
          await pairTill(next);
          setResumeFrom(TILL_SECTIONS[0].section);
          router.replace(ROUTES.TILL);
        },
      },
    );
  };

  const handleRetryBootstrap = () => {
    if (!identity) return;
    const failed = TILL_SECTIONS.find(({ section }) => bootstrap.progress[section].status === "failed")?.section;
    void runBootstrap(identity.device_token, failed ?? resumeFrom ?? TILL_SECTIONS[0].section).then((ok) => {
      if (ok) setResumeFrom(null);
    });
  };

  const submitPin = useCallback(
    (value: string) => {
      if (!identity || pinLogin.isPending || checkingOffline || lockout.isActive) return;
      if (!isValidPhone(phone, region) || !e164) {
        setPhoneError("Enter the phone number on your staff profile.");
        return;
      }
      if (!isCompletePin(value, null)) {
        setPinError(`Your PIN is ${PIN_RULES.MIN_LENGTH} to ${PIN_RULES.MAX_LENGTH} digits.`);
        return;
      }
      const tillIdentity = identity;
      if (!online) {
        setCheckingOffline(true);
        void offlinePin
          .check({ identity: tillIdentity, phone: e164, pin: value })
          .catch(() => ({ kind: "unknown" as const }))
          .then((outcome) => {
            setCheckingOffline(false);
            if (outcome.kind === "ok") {
              setOfflineFailures(clearOfflinePinFailures(offlineFailures, e164));
              clearSessionQueries(queryClient);
              // No server to ask: the till's own bootstrap stands in for the profile, business and branch reads.
              queryClient.setQueryData(queryKeys.identity.profile(), outcome.profile, { updatedAt: 0 });
              queryClient.setQueryData(queryKeys.tenancy.businesses(), [outcome.membership], { updatedAt: 0 });
              queryClient.setQueryData(queryKeys.tenancy.branches(tillIdentity.business_id), [outcome.branch], { updatedAt: 0 });
              startOfflineSession({
                user_id: outcome.userId,
                name: outcome.name,
                phone: e164,
                started_at: new Date().toISOString(),
              });
              setBusinessId(tillIdentity.business_id);
              setBranchId(tillIdentity.branch_id);
              router.replace(ROUTES.POS);
              return;
            }
            setPin("");
            setShakeSignal((signal) => signal + 1);
            if (outcome.kind === "wrong_pin") {
              const next = recordOfflinePinFailure(offlineFailures, e164);
              setOfflineFailures(next.failures);
              if (next.lockSeconds > 0) {
                setPinError(null);
                setLockouts(recordPinLockout(lockouts, e164, next.lockSeconds, Date.now()));
                return;
              }
              setPinError(wrongOfflinePinMessage(next.attemptsRemaining));
              return;
            }
            setPinError(
              outcome.kind === "expired" ? OFFLINE_SIGN_IN_COPY.expired : OFFLINE_SIGN_IN_COPY.unknown,
            );
          });
        return;
      }
      pinLogin.mutate(
        { phone: e164, pin: value },
        {
          onSuccess: (result) => {
            setLockouts(clearPinLockout(lockouts, e164));
            setOfflineFailures(clearOfflinePinFailures(offlineFailures, e164));
            void offlinePin.markOnline().catch(() => undefined);
            // Nothing cached for the last cashier may leak into this one's till.
            clearSessionQueries(queryClient);
            setTokens(result);
            setBusinessId(tillIdentity.business_id);
            setBranchId(tillIdentity.branch_id);
            router.replace(ROUTES.POS);
          },
          onError: (requestError) => {
            setPin("");
            setShakeSignal((signal) => signal + 1);
            const failure = mapPinLoginFailure(requestError);
            if (failure.kind === "locked" && failure.retryAfterSeconds > 0) {
              setPinError(null);
              setLockouts(recordPinLockout(lockouts, e164, failure.retryAfterSeconds, Date.now()));
              return;
            }
            setPinError(failure.message);
          },
        },
      );
    },
    [
      identity,
      pinLogin,
      checkingOffline,
      lockout.isActive,
      phone,
      region,
      e164,
      online,
      offlinePin,
      offlineFailures,
      setOfflineFailures,
      startOfflineSession,
      lockouts,
      setLockouts,
      queryClient,
      setTokens,
      setBusinessId,
      setBranchId,
      router,
    ],
  );

  const handleKey = useCallback(
    (key: string) => {
      if (key === "clear") {
        setPin("");
        setPinError(null);
        return;
      }
      if (key === "backspace") {
        setPin((current) => current.slice(0, -1));
        return;
      }
      setPin((current) => appendPinDigit(current, key, null));
      setPinError(null);
    },
    [],
  );

  let title = "New till";
  let content: React.ReactNode;
  if (!hydrated || !resolved || (status === "paired" && resumeFrom === undefined) || (bootstrapped && sessionOpen)) {
    content = <div className="h-96 w-full animate-pulse rounded-[1.25rem] bg-(--lp-surface) motion-reduce:animate-none" aria-busy="true" aria-label="Opening the till" />;
  } else if (status === "paired" && identity && (needsBootstrap || bootstrap.running)) {
    title = "Almost ready";
    content = (
      <TillBootstrapProgress
        businessName={identity.business_name}
        progress={bootstrap.progress}
        running={bootstrap.running}
        onRetry={handleRetryBootstrap}
      />
    );
  } else if (status === "paired" && identity) {
    title = identity.name;
    content = (
      <TillSignIn
        tillName={identity.name}
        branchName={identity.branch_name}
        businessName={identity.business_name}
        phoneRegion={region}
        phone={phone}
        onPhoneChange={(value) => {
          setPhone(value);
          setPhoneError(null);
        }}
        phoneError={phoneError}
        pin={pin}
        onKey={handleKey}
        onSubmit={() => submitPin(pin)}
        checking={pinLogin.isPending || checkingOffline}
        error={pinError}
        lockedSeconds={lockout.secondsLeft}
        shakeSignal={shakeSignal}
        offline={!online}
        profiles={profiles}
        selectedPhone={selectedPhone}
        onSelectProfile={(profile) => {
          setSelectedPhone(profile?.phone ?? null);
          setPhone(profile?.phone ?? "");
          setPhoneError(null);
          setPin("");
          setPinError(null);
        }}
      />
    );
  } else if (step === "confirm" && claimPreview) {
    content = (
      <TillClaimConfirm
        preview={claimPreview}
        onConfirm={handleClaim}
        onBack={() => {
          claim.reset();
          setStep("code");
        }}
        pending={claim.isPending || step !== "confirm"}
        error={claim.error ? describeClaimError(claim.error) : null}
      />
    );
  } else {
    content = (
      <TillCodeEntry
        code={code}
        onCodeChange={(value) => {
          setCode(normalizePairingCode(value));
          preview.reset();
        }}
        onSubmit={handlePreview}
        pending={preview.isPending}
        error={preview.error ? describeClaimError(preview.error) : null}
        notice={params.get("revoked") ? "An owner revoked this till, so its data was wiped. Pair it again with a new code." : null}
      />
    );
  }

  return (
    <AuthChapter tone="green" title={title} intro={identity?.business_name ?? "Pair this browser with a till"} compact>
      {content}
    </AuthChapter>
  );
}

export default function TillPage() {
  return (
    <Suspense fallback={null}>
      <TillScreen />
    </Suspense>
  );
}
