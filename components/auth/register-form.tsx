"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { registerSchema, scorePassword, type RegisterValues } from "@/lib";

import { Button } from "@/components/ui/button";
import { AvailabilityHint } from "@/components/ui/availability-hint";
import { Input } from "@/components/ui/input";
import type { TAvailabilityStatus } from "@/hooks/use-availability";
import { PasswordInput } from "@/components/ui/password-input";
import { PhoneInput } from "@/components/ui/phone-input";

import { AuthHeading } from "./auth-heading";
import { FormField } from "./form-field";
import { GoogleButton } from "./google-button";
import { RequestErrorBanner } from "./notice-banner";
import { PasswordStrengthMeter } from "./password-strength-meter";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";
import { cn } from "@/lib/utils";

export interface RegisterFormProps {
  emailStatus?: TAvailabilityStatus;
  phoneStatus?: TAvailabilityStatus;
  /** Reports what is typed so the page can check it is free. */
  onIdentifierChange?: (field: "email" | "phone", value: string) => void;
  onSubmit: (values: RegisterValues) => void;
  pending?: boolean;
  error?: { title: string; messages: string[] } | null;
  /** Per-field messages from a rejected request, keyed by form field. */
  fieldErrors?: Partial<Record<keyof RegisterValues, string>>;
  phoneRegion: string;
  googleHref: string;
  signInHref: string;
}

const INPUT_CLASS = "h-12 text-base";

const STEP_FIELDS: (keyof RegisterValues)[][] = [
  ["name", "businessName"],
  ["email", "phone"],
  ["password", "passwordConfirmation"],
];
const STEP_TITLES = ["About you", "How to reach you", "Secure it"];

/**
 * The owner's sign-up: name, business, email, phone and a confirmed password, or Google.
 */
export function RegisterForm({
  emailStatus = "idle",
  phoneStatus = "idle",
  onIdentifierChange,
  onSubmit,
  pending,
  error,
  fieldErrors,
  phoneRegion,
  googleHref,
  signInHref,
}: RegisterFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    trigger,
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
  const [step, setStep] = useState(0);
  const password = useWatch({ control, name: "password" });
  const passwordConfirmation = useWatch({ control, name: "passwordConfirmation" });
  const email = useWatch({ control, name: "email" });
  const phone = useWatch({ control, name: "phone" });

  useEffect(() => {
    onIdentifierChange?.("email", email ?? "");
  }, [email, onIdentifierChange]);

  useEffect(() => {
    onIdentifierChange?.("phone", phone ?? "");
  }, [phone, onIdentifierChange]);

  const hasTypedConfirmation = Boolean(passwordConfirmation && passwordConfirmation.length > 0);
  const passwordsMatch = hasTypedConfirmation && Boolean(password) && password === passwordConfirmation;

  useEffect(() => {
    if (!fieldErrors) return;
    for (const [field, message] of Object.entries(fieldErrors)) {
      if (message) setError(field as keyof RegisterValues, { type: "server", message });
    }
    const first = Object.keys(fieldErrors).find((field) => fieldErrors[field as keyof RegisterValues]);
    const target = STEP_FIELDS.findIndex((fields) => fields.includes(first as keyof RegisterValues));
    if (target >= 0) setStep(target);
  }, [fieldErrors, setError]);

  const next = async () => {
    if (step === 1 && (emailStatus === "taken" || phoneStatus === "taken")) return;
    if (await trigger(STEP_FIELDS[step])) setStep((current) => current + 1);
  };

  const last = step === STEP_FIELDS.length - 1;

  return (
    <div className="flex flex-col">
      <AuthHeading
        title={
          <span className="inline-flex items-center gap-2.5 sm:gap-3">
            Create your account
            <Store aria-hidden="true" className="size-6 sm:size-7" />
          </span>
        }
        description={`Step ${step + 1} of ${STEP_FIELDS.length} · ${STEP_TITLES[step]}`}
        descriptionClassName="w-full text-(--lp-muted) leading-relaxed"
      />

      <div className="mt-4 flex gap-1.5" aria-hidden="true">
        {STEP_FIELDS.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-200",
              i <= step ? "bg-(--lp-ink)" : "bg-(--lp-raise)",
            )}
          />
        ))}
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (last) void handleSubmit(onSubmit)(event);
          else void next();
        }}
        className="mt-5 flex flex-col gap-4"
      >
        {step === 0 && (
          <>
            <GoogleButton href={googleHref} className="h-12 text-base" />
            <TextDivider className="text-sm">or sign up with your email</TextDivider>
            <FormField label="Full name" htmlFor="name" error={errors.name?.message}>
              <Input
                id="name"
                autoComplete="name"
                placeholder="Ama Mensah"
                className={cn(INPUT_CLASS, "bg-(--lp-surface)")}
                aria-invalid={!!errors.name}
                {...register("name")}
              />
            </FormField>
            <FormField label="Business name" htmlFor="businessName" error={errors.businessName?.message}>
              <Input
                id="businessName"
                autoComplete="organization"
                placeholder="Your business name"
                className={cn(INPUT_CLASS, "bg-(--lp-surface)")}
                aria-invalid={!!errors.businessName}
                {...register("businessName")}
              />
            </FormField>
          </>
        )}

        {step === 1 && (
          <>
            <FormField label="Email" htmlFor="email" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@yourbusiness.com"
                className={cn(INPUT_CLASS, "bg-(--lp-surface)")}
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <AvailabilityHint field="email" status={emailStatus} className="mt-1.5" />
            </FormField>
            <FormField label="Phone number" htmlFor="phone" error={errors.phone?.message}>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <PhoneInput
                    id="phone"
                    region={phoneRegion}
                    placeholder="024 123 4567"
                    className={cn(INPUT_CLASS, "bg-(--lp-surface)")}
                    invalid={!!errors.phone}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
              <AvailabilityHint field="phone" status={phoneStatus} className="mt-1.5" />
            </FormField>
            <p className="font-body text-sm leading-normal text-(--lp-muted)">
              We&apos;ll send a 6-digit code to confirm it&apos;s really you.
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <FormField label="Password" htmlFor="password" error={errors.password?.message}>
              <PasswordInput
                id="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className={cn(INPUT_CLASS, "bg-(--lp-surface)")}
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
                    <span className="inline-flex items-center gap-1 font-body text-sm font-semibold text-(--lp-ink)">
                      <Check className="size-3.5 stroke-[2.5]" aria-hidden />
                      Passwords match
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-body text-sm font-medium text-(--lp-muted)">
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
                className={cn(INPUT_CLASS, "bg-(--lp-surface)")}
                aria-invalid={!!errors.passwordConfirmation}
                {...register("passwordConfirmation")}
              />
            </FormField>
            <PasswordStrengthMeter strength={scorePassword(password)} className="gap-1.5 py-0.5" />
            <p className="font-body text-sm leading-normal text-(--lp-muted)">
              By continuing you agree to our <TextLink href="/terms">Terms</TextLink> &amp;{" "}
              <TextLink href="/privacy">Privacy Policy</TextLink>.
            </p>
          </>
        )}

        <RequestErrorBanner error={error} />

        <div className="flex gap-3">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((current) => current - 1)}
              className="h-12 px-5 text-base"
              aria-label="Back"
            >
              <ArrowLeft className="size-4" aria-hidden />
            </Button>
          )}
          <Button
            type="submit"
            variant="accent"
            arrow
            pending={last ? pending : false}
            className="h-12 flex-1 text-base"
          >
            {last ? "Create account" : "Continue"}
          </Button>
        </div>
      </form>

      <PromptLine className="mt-5 text-sm">
        Already have a Shikaly account? <TextLink href={signInHref}>Sign in</TextLink>
      </PromptLine>
    </div>
  );
}
