"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { AuthBrandPanel, AuthSplitLayout, StepList, VerifyContactForm } from "@/components/auth";
import { useConfirmVerificationMutation, useSendVerificationMutation } from "@/hooks/use-auth";
import { useCountdown } from "@/hooks/use-countdown";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import type { TVerificationChannel } from "@/interface";
import { describeRequestError, ONBOARDING, ROUTES, useAuthStore } from "@/lib";

/**
 * Sign-up step 2: confirms the owner's email or phone with a 6-digit code. Sends the first code on
 * arrival; switching channel or asking again resends.
 */
export default function VerifyContactPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const profile = useProfileQuery(hydrated && isAuthenticated);
  const send = useSendVerificationMutation();
  const confirm = useConfirmVerificationMutation();
  const cooldown = useCountdown();
  const [channel, setChannel] = useState<TVerificationChannel>("email");
  const sentInitial = useRef(false);

  useEffect(() => {
    if (hydrated) {
      if (!isAuthenticated) {
        router.replace(ROUTES.SIGN_UP);
      } else {
        router.replace(ROUTES.SIGN_UP_STORE);
      }
    }
  }, [hydrated, isAuthenticated, router]);

  // The first code goes out to both channels as soon as we know where to send it.
  useEffect(() => {
    if (!profile.data || sentInitial.current || isAuthenticated) return;
    sentInitial.current = true;
    if (profile.data.email) send.mutate({ channel: "email" });
    if (profile.data.phone) send.mutate({ channel: "sms" });
    cooldown.start(ONBOARDING.RESEND_COOLDOWN_SECONDS);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the profile arrives
  }, [profile.data, isAuthenticated]);

  const error = useMemo(() => {
    const failed = confirm.error ?? send.error;
    if (!failed) return null;
    return {
      title: confirm.error ? "That code didn't work" : "We couldn't send the code",
      messages: [describeRequestError(failed)],
    };
  }, [confirm.error, send.error]);

  const handleResend = (targetChannel: TVerificationChannel) => {
    confirm.reset();
    setChannel(targetChannel);
    send.mutate(
      { channel: targetChannel },
      {
        onSuccess: () => {
          cooldown.start(ONBOARDING.RESEND_COOLDOWN_SECONDS);
          toast.success(
            `A new code was sent via ${targetChannel === "email" ? "email" : "SMS"}.`,
          );
        },
      },
    );
  };

  const handleSubmit = (code: string) => {
    confirm.mutate(
      { channel, code },
      {
        onSuccess: () => {
          toast.success(channel === "email" ? "Email confirmed." : "Phone number confirmed.");
          router.push(ROUTES.SIGN_UP_STORE);
        },
      },
    );
  };

  const handlePasskey = () => {
    toast.info("Passkeys can be set up in your store settings after sign-up.");
  };

  const handleBackupCode = () => {
    toast.info("Backup codes will be generated when you enable two-step verification.");
  };

  return (
    <AuthSplitLayout
      panel={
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
      }
    >
      <VerifyContactForm
        destinations={{
          email: profile.data?.email ?? null,
          sms: profile.data?.phone ?? null,
        }}
        onSubmit={handleSubmit}
        onResend={handleResend}
        onPasskey={handlePasskey}
        onBackupCode={handleBackupCode}
        helpHref={ROUTES.CONTACT}
        resendIn={cooldown.secondsLeft}
        pending={confirm.isPending}
        resendPending={send.isPending}
        error={error}
      />
    </AuthSplitLayout>
  );
}
