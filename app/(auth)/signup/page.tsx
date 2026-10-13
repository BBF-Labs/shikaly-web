"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";

import { AuthBrandPanel, AuthSplitLayout, RegisterForm, StepList } from "@/components/auth";
import { useRegisterMutation } from "@/hooks/use-auth";
import { describeRequestError, getFieldErrors, ROUTES, type RegisterValues } from "@/lib";

const ONBOARDING_STEPS = [
  "Create your account",
  "Confirm your email or phone",
  "Add fingerprint sign-in or a code app",
];

/** The backend's field names, mapped onto the form's. */
const FIELD_NAMES: Record<string, keyof RegisterValues> = {
  name: "name",
  business_name: "businessName",
  identifier: "identifier",
  password: "password",
};

/** Owner sign-up: step 1 of onboarding. */
export default function RegisterPage() {
  const router = useRouter();
  const registerAccount = useRegisterMutation();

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
        business_name: values.businessName,
        identifier: values.identifier,
        password: values.password,
      },
      {
        onSuccess: () => {
          toast.success("Account created. Sign in to continue.");
          router.push(ROUTES.SIGN_IN);
        },
      },
    );
  };

  return (
    <AuthSplitLayout
      panel={
        <AuthBrandPanel tone="forest" eyebrow="Step 1 of 3" title={
            <>
              Set up your business <br className="hidden lg:block" />
              in minutes.
            </>
          }>
          <StepList steps={ONBOARDING_STEPS} current={0} />
        </AuthBrandPanel>
      }
    >
      <RegisterForm
        onSubmit={handleSubmit}
        pending={registerAccount.isPending}
        error={error}
        fieldErrors={fieldErrors}
        signInHref={ROUTES.SIGN_IN}
      />
    </AuthSplitLayout>
  );
}
