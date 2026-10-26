"use client";

import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { AuthChapter, RegisterForm, StepList } from "@/components/auth";
import { useAvailability } from "@/hooks/use-availability";
import { useRegisterMutation } from "@/hooks/use-auth";
import { useGeoDetectQuery } from "@/hooks/use-reference";
import type { IMfaPending } from "@/interface";
import {
  AUTH_ENDPOINTS,
  describeRequestError,
  getFieldErrors,
  ONBOARDING,
  parseAvailableFactors,
  ROUTES,
  useAuthStore,
  useScopeStore,
  type RegisterValues,
} from "@/lib";
import { CONFIG } from "@/utils/config";

const FALLBACK_DIAL_CODE = "+233";

/** The backend's field names, mapped onto the form's. */
const FIELD_NAMES: Record<string, keyof RegisterValues> = {
  name: "name",
  business_name: "businessName",
  identifier: "email",
  email: "email",
  phone: "phone",
  password: "password",
  password_confirmation: "passwordConfirmation",
};

function needsMfa(result: unknown): result is IMfaPending {
  return typeof result === "object" && result !== null && "mfa_ticket" in result && !!(result as IMfaPending).mfa_ticket;
}

/** Owner sign-up: step 1 of onboarding. Signs straight in, or challenges MFA if required. */
export default function RegisterPage() {
  const router = useRouter();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setMfaTicket = useAuthStore((state) => state.setMfaTicket);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const registerAccount = useRegisterMutation();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const emailCheck = useAvailability({ field: "email", value: email });
  const phoneCheck = useAvailability({ field: "phone", value: phone });
  const handleIdentifierChange = useCallback((field: "email" | "phone", value: string) => {
    if (field === "email") setEmail(value);
    else setPhone(value);
  }, []);
  const geo = useGeoDetectQuery();

  const dialCode = geo.data?.detected_country.dial_code ?? FALLBACK_DIAL_CODE;

  const { error, fieldErrors } = useMemo(() => {
    if (!registerAccount.error) return { error: null, fieldErrors: undefined };
    const fieldErrors: Partial<Record<keyof RegisterValues, string>> = {};
    for (const [key, messages] of Object.entries(getFieldErrors(registerAccount.error) ?? {})) {
      const field = FIELD_NAMES[key];
      if (field && messages[0]) fieldErrors[field] = messages[0];
    }
    return {
      error: {
        title: "We couldn't create your account",
        messages: [describeRequestError(registerAccount.error)],
      },
      fieldErrors,
    };
  }, [registerAccount.error]);

  const handleSubmit = (values: RegisterValues) => {
    registerAccount.mutate(
      {
        name: values.name,
        business_name: values.businessName?.trim() || values.name,
        email: values.email,
        phone: `${dialCode}${values.phone.replace(/\D/g, "").replace(/^0/, "")}`,
        password: values.password,
        password_confirmation: values.passwordConfirmation,
      },
      {
        onSuccess: (result) => {
          if (result.business_id) {
            setBusinessId(result.business_id);
          }
          if (needsMfa(result)) {
            setMfaTicket(
              result.mfa_ticket,
              parseAvailableFactors(result.available_factors),
              values.email,
              `${dialCode}${values.phone.replace(/\D/g, "").replace(/^0/, "")}`,
            );
            router.push(`${ROUTES.MFA}?redirect=${encodeURIComponent(ROUTES.SIGN_UP_STORE)}&signup=1`);
            return;
          }
          if (result.access_token) {
            setTokens({
              access_token: result.access_token,
              refresh_token: result.refresh_token,
            });
          }
          router.push(ROUTES.SIGN_UP_VERIFY);
        },
      },
    );
  };

  return (
    <AuthChapter
      tone="green"
      title="Set up your business in minutes."
      aside={<StepList steps={[...ONBOARDING.STEPS]} current={0} />}
    >
      <RegisterForm
        emailStatus={emailCheck.status}
        phoneStatus={phoneCheck.status}
        onIdentifierChange={handleIdentifierChange}
        onSubmit={handleSubmit}
        pending={registerAccount.isPending}
        error={error}
        fieldErrors={fieldErrors}
        dialCode={dialCode}
        flag={geo.data?.detected_country.flag}
        googleHref={`${CONFIG.API_BASE_URL}${AUTH_ENDPOINTS.googleRedirect}`}
        signInHref={ROUTES.SIGN_IN}
      />
    </AuthChapter>
  );
}
