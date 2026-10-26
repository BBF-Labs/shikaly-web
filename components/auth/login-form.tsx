"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FingerprintPattern } from "lucide-react";
import { useForm } from "react-hook-form";

import { loginSchema, type LoginErrorDetail, type LoginValues } from "@/lib";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

import { AuthHeading } from "./auth-heading";
import { FormField } from "./form-field";
import { GoogleButton } from "./google-button";
import { RequestErrorBanner } from "./notice-banner";
import { TextDivider } from "./text-divider";
import { TextLink } from "./text-link";

export interface LoginFormProps {
  onSubmit: (values: LoginValues) => void;
  onPasskeySignIn: (identifier?: string) => void;
  pending?: boolean;
  passkeyPending?: boolean;
  error?: LoginErrorDetail | null;
  forgotPasswordHref: string;
  cashierSignInHref: string;
  signUpHref: string;
  googleHref?: string;
}

/** Email-or-phone and password sign-in, with passkey, google auth, and cashier-PIN alternatives. */
export function LoginForm({
  onSubmit,
  onPasskeySignIn,
  pending,
  passkeyPending,
  error,
  forgotPasswordHref,
  cashierSignInHref,
  signUpHref,
  googleHref,
}: LoginFormProps) {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  return (
    <div className="flex flex-col">
      <AuthHeading title="Welcome back" />

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {googleHref && <GoogleButton href={googleHref} label="Google" className="h-12 w-full text-base" />}
        <Button
          type="button"
          variant="dark"
          className="h-12 w-full text-base"
          icon={<FingerprintPattern />}
          pending={passkeyPending}
          disabled={pending}
          onClick={() => onPasskeySignIn(getValues("identifier")?.trim() || undefined)}
        >
          Passkey
        </Button>
      </div>

      <TextDivider className="my-3">or</TextDivider>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3.5"
      >
        <FormField label="Email or phone" htmlFor="identifier" error={errors.identifier?.message}>
          <Input
            id="identifier"
            type="text"
            inputMode="email"
            autoComplete="username"
            placeholder="you@yourbusiness.com"
            aria-invalid={!!errors.identifier}
            className="h-12 bg-(--lp-surface) text-base"
            {...register("identifier")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          action={<TextLink href={forgotPasswordHref}>Forgot password?</TextLink>}
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Your password"
            aria-invalid={!!errors.password}
            className="h-12 bg-(--lp-surface) text-base"
            {...register("password")}
          />
        </FormField>

        <RequestErrorBanner error={error} />

        <Button
          type="submit"
          variant="accent"
          arrow
          pending={pending}
          disabled={passkeyPending}
          className="h-12 w-full text-base"
        >
          Continue
        </Button>
      </form>

      <p className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-body text-sm text-(--lp-muted)">
        <span>
          New to Shikaly? <TextLink href={signUpHref}>Create an account</TextLink>
        </span>
        <TextLink href={cashierSignInHref}>Cashier PIN sign-in</TextLink>
      </p>
    </div>
  );
}
