"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FingerprintPattern, Store } from "lucide-react";
import { useForm } from "react-hook-form";

import { loginSchema, type LoginErrorDetail, type LoginValues } from "@/lib";

import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

import { AuthHeading } from "./auth-heading";
import { FormField } from "./form-field";
import { GoogleButton } from "./google-button";
import { RequestErrorBanner } from "./notice-banner";
import { TextDivider } from "./text-divider";
import { PromptLine, TextLink } from "./text-link";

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
      <AuthHeading title="Welcome back" description="Sign in with your email or phone number." />

      <div className="mt-5 flex flex-col gap-2.5 sm:mt-8 lg:mt-4 xl:mt-6">
        {googleHref && (
          <GoogleButton
            href={googleHref}
            className="h-11 text-[0.9375rem] sm:h-13 sm:text-base lg:h-10.5 xl:h-12 w-full"
          />
        )}
        <Button
          type="button"
          variant="dark"
          className="h-11 text-[0.9375rem] sm:h-13 sm:text-base lg:h-10.5 xl:h-12 w-full"
          icon={<FingerprintPattern />}
          pending={passkeyPending}
          disabled={pending}
          onClick={() => onPasskeySignIn(getValues("identifier")?.trim() || undefined)}
        >
          Sign in with passkey
        </Button>
      </div>

      <TextDivider className="my-3 sm:my-4 lg:my-2.5 xl:my-3">or</TextDivider>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3.5 sm:gap-5 lg:gap-3 xl:gap-3.5"
      >
        <FormField label="Email or phone" htmlFor="identifier" error={errors.identifier?.message}>
          <Input
            id="identifier"
            type="text"
            inputMode="email"
            autoComplete="username"
            placeholder="you@yourbusiness.com"
            aria-invalid={!!errors.identifier}
            className="h-12 bg-white text-base"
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
            className="h-12 bg-white text-base"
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
          className="h-11 text-[0.9375rem] sm:h-13 sm:text-base lg:h-10.5 xl:h-12 w-full"
        >
          Continue
        </Button>
      </form>

      <ButtonLink
        href={cashierSignInHref}
        variant="soft"
        size="default"
        icon={<Store />}
        className="mt-3.5 sm:mt-4 lg:mt-3 h-auto min-h-11 py-2.5 sm:py-3 whitespace-normal [&>span]:whitespace-normal text-xs sm:text-[0.9375rem] w-full"
      >
        Cashier? Sign in with your PIN on a shop device
      </ButtonLink>

      <PromptLine className="mt-4 sm:mt-6 lg:mt-3 xl:mt-4 text-xs sm:text-sm">
        New to Shikaly? <TextLink href={signUpHref}>Create an account</TextLink>
      </PromptLine>
    </div>
  );
}
