"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import { registerSchema, scorePassword, type RegisterValues } from "@/lib";

import { AuthHeading } from "./auth-heading";
import { FormField, TextInput } from "./form-field";
import { RequestErrorBanner } from "./notice-banner";
import { PasswordStrengthMeter } from "./password-strength-meter";
import { PillButton } from "./pill-button";
import { SparkleIcon } from "./sparkle-icon";
import { PromptLine, TextLink } from "./text-link";

export interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => void;
  pending?: boolean;
  error?: { title: string; messages: string[] } | null;
  /** Per-field messages from a rejected request, keyed by form field. */
  fieldErrors?: Partial<Record<keyof RegisterValues, string>>;
  signInHref: string;
}

/** The owner's sign-up form: name, business, email or phone and password, with a strength meter. */
export function RegisterForm({
  onSubmit,
  pending,
  error,
  fieldErrors,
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
    defaultValues: { name: "", businessName: "", identifier: "", password: "" },
  });
  const password = useWatch({ control, name: "password" });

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
            <SparkleIcon className="size-6 sm:size-8 lg:size-7 xl:size-8" />
          </span>
        }
        description="One account works across all BetaForge apps."
      />

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 flex flex-col gap-3.5 sm:mt-6 sm:gap-5 lg:mt-3 lg:gap-2.5 xl:mt-4 xl:gap-3.5"
      >
        <FormField label="Your name" htmlFor="name" error={errors.name?.message}>
          <TextInput
            id="name"
            autoComplete="name"
            placeholder="Ama Mensah"
            invalid={!!errors.name}
            {...register("name")}
          />
        </FormField>

        <FormField label="Business name" htmlFor="businessName" error={errors.businessName?.message}>
          <TextInput
            id="businessName"
            autoComplete="organization"
            placeholder="Mensah Pharmacy"
            invalid={!!errors.businessName}
            {...register("businessName")}
          />
        </FormField>

        <FormField label="Email or phone" htmlFor="identifier" error={errors.identifier?.message}>
          <TextInput
            id="identifier"
            autoComplete="username"
            placeholder="+233 24 000 0000"
            invalid={!!errors.identifier}
            {...register("identifier")}
          />
        </FormField>

        <div className="flex flex-col gap-2 lg:gap-1.5 xl:gap-2">
          <FormField label="Password" htmlFor="password" error={errors.password?.message}>
            <TextInput
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              invalid={!!errors.password}
              {...register("password")}
            />
          </FormField>
          <PasswordStrengthMeter strength={scorePassword(password)} />
        </div>

        <p className="font-body text-xs leading-normal text-stone sm:text-sm sm:leading-relaxed">
          By continuing you agree to the Terms and Privacy Policy. We&apos;ll send you a code to
          confirm it&apos;s you.
        </p>

        <RequestErrorBanner error={error} />

        <PillButton
          type="submit"
          arrow
          pending={pending}
          className="h-11 text-[0.9375rem] sm:h-13 sm:text-base lg:h-10.5 xl:h-12"
        >
          Create account
        </PillButton>
      </form>

      <PromptLine className="mt-4 sm:mt-6 lg:mt-2.5 xl:mt-4 text-xs sm:text-sm">
        Already have a BetaForge account? <TextLink href={signInHref}>Sign in</TextLink>
      </PromptLine>
    </div>
  );
}
