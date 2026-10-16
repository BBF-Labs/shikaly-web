"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { registerSchema, scorePassword, type RegisterValues } from "@/lib";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

import { AuthHeading } from "./auth-heading";
import { FormField } from "./form-field";
import { GoogleButton } from "./google-button";
import { RequestErrorBanner } from "./notice-banner";
import { PasswordStrengthMeter } from "./password-strength-meter";
import { PhoneInput } from "./phone-input";
import { SparkleIcon } from "./sparkle-icon";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";
import { cn } from "@/lib/utils";

export interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => void;
  pending?: boolean;
  error?: { title: string; messages: string[] } | null;
  /** Per-field messages from a rejected request, keyed by form field. */
  fieldErrors?: Partial<Record<keyof RegisterValues, string>>;
  /** The visitor's country dial code (edge-detected, Ghana by default). */
  dialCode: string;
  flag?: string | null;
  googleHref: string;
  signInHref: string;
}

const FIELD_GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:gap-3 xl:gap-3.5";
const INPUT_CLASS = "h-11 sm:h-12 lg:h-10.5 xl:h-11.5 text-sm sm:text-base";

/**
 * The owner's sign-up: name, business, email, phone and a confirmed password, or Google.
 */
export function RegisterForm({
  onSubmit,
  pending,
  error,
  fieldErrors,
  dialCode,
  flag,
  googleHref,
  signInHref,
}: RegisterFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      businessName: "",
      email: "",
      phone: "",
      password: "",
      passwordConfirmation: "",
    },
  });
  const password = useWatch({ control, name: "password" });
  const passwordConfirmation = useWatch({ control, name: "passwordConfirmation" });

  const hasTypedConfirmation = Boolean(passwordConfirmation && passwordConfirmation.length > 0);
  const passwordsMatch = hasTypedConfirmation && Boolean(password) && password === passwordConfirmation;

  useEffect(() => {
    if (!fieldErrors) return;
    for (const [field, message] of Object.entries(fieldErrors)) {
      if (message) setError(field as keyof RegisterValues, { type: "server", message });
    }
  }, [fieldErrors, setError]);

  return (
    <div className="flex flex-col">
      <AuthHeading
        title={
          <span className="inline-flex items-center gap-2.5 sm:gap-3">
            Create your account
            <SparkleIcon className="size-6 sm:size-7 lg:size-6 xl:size-7" />
          </span>
        }
        description="Free to start. Sell for cash today, add card & MoMo anytime."
        descriptionClassName="w-full text-stone leading-relaxed"
      />

      <GoogleButton
        href={googleHref}
        className="mt-4 sm:mt-6 lg:mt-3.5 xl:mt-5 h-11 text-[0.9375rem] sm:h-12 sm:text-base lg:h-10.5 xl:h-12"
      />

      <TextDivider className="my-2.5 sm:my-3.5 lg:my-2 xl:my-2.5 text-xs sm:text-sm">
        or sign up with your email
      </TextDivider>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3 sm:gap-4 lg:gap-2.5 xl:gap-3.5"
      >
        <FormField label="Full name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Ama Mensah"
            className={cn(INPUT_CLASS, "bg-white")}
            aria-invalid={!!errors.name}
            {...register("name")}
          />
        </FormField>

        <FormField label="Business name" htmlFor="businessName" error={errors.businessName?.message}>
          <Input
            id="businessName"
            autoComplete="organization"
            placeholder="Mensah Pharmacy"
            className={cn(INPUT_CLASS, "bg-white")}
            aria-invalid={!!errors.businessName}
            {...register("businessName")}
          />
        </FormField>

        <div className={FIELD_GRID}>
          <FormField label="Email" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="ama@mensahpharmacy.com"
              className={cn(INPUT_CLASS, "bg-white")}
              aria-invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>

          <FormField label="Phone number" htmlFor="phone" error={errors.phone?.message}>
            <PhoneInput
              id="phone"
              dialCode={dialCode}
              flag={flag}
              placeholder="24 123 4567"
              className={INPUT_CLASS}
              invalid={!!errors.phone}
              {...register("phone")}
            />
          </FormField>
        </div>

        <div className={FIELD_GRID}>
          <FormField label="Password" htmlFor="password" error={errors.password?.message}>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className={cn(INPUT_CLASS, "bg-white")}
              aria-invalid={!!errors.password}
              {...register("password")}
            />
          </FormField>

          <FormField
            label="Confirm password"
            htmlFor="passwordConfirmation"
            error={errors.passwordConfirmation?.message}
            action={
              hasTypedConfirmation ? (
                passwordsMatch ? (
                  <span className="inline-flex items-center gap-1 font-body text-xs font-semibold text-forest">
                    <Check className="size-3.5 stroke-[2.5]" aria-hidden />
                    Passwords match
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-body text-xs font-medium text-stone">
                    Passwords don&apos;t match
                  </span>
                )
              ) : null
            }
          >
            <PasswordInput
              id="passwordConfirmation"
              autoComplete="new-password"
              placeholder="Type it again"
              className={cn(INPUT_CLASS, "bg-white")}
              aria-invalid={!!errors.passwordConfirmation}
              {...register("passwordConfirmation")}
            />
          </FormField>
        </div>

        <PasswordStrengthMeter strength={scorePassword(password)} className="gap-1.5 py-0.5" />

        <p className="font-body text-xs leading-normal text-stone">
          By continuing you agree to our{" "}
          <TextLink href="/terms">Terms</TextLink> &amp;{" "} {/* // * */}
          <TextLink href="/privacy">Privacy Policy</TextLink>. We&apos;ll send a 6-digit code to verify. {/* // * */}
        </p>

        <RequestErrorBanner error={error} />

        <Button
          type="submit"
          variant="accent"
          arrow
          pending={pending}
          className="h-11 text-[0.9375rem] sm:h-12 sm:text-base lg:h-10.5 xl:h-12 w-full"
        >
          Create account
        </Button>
      </form>

      <PromptLine className="mt-3.5 sm:mt-5 lg:mt-3 xl:mt-4 text-xs sm:text-sm">
        Already have a Shikaly account? <TextLink href={signInHref}>Sign in</TextLink>
      </PromptLine>
    </div>
  );
}
