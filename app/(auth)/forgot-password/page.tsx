"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import {
  AuthCard,
  AuthCenteredLayout,
  AuthHeading,
  FormField,
  OtpCodeInput,
  PillButton,
  PillButtonLink,
  TextInput,
} from "@/components/auth";
import { useForgotPasswordMutation, useResetPasswordMutation } from "@/hooks/use-auth";
import { ROUTES } from "@/lib/constants";
import { normalizeIdentifier } from "@/lib/phone";

type Step = "ask" | "reset" | "done";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const CODE_LENGTH = 6;
const MIN_PASSWORD = 8;

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("ask");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const forgot = useForgotPasswordMutation();
  const reset = useResetPasswordMutation();

  const ask = (event: FormEvent) => {
    event.preventDefault();
    setProblem(null);
    forgot.mutate(
      { identifier: normalizeIdentifier(identifier) },
      {
        onSuccess: () => setStep("reset"),
        onError: () => setProblem("We could not send a code just now. Please try again."),
      },
    );
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    setProblem(null);
    if (code.length < CODE_LENGTH) return setProblem("Enter the 6-digit code we sent you.");
    if (password.length < MIN_PASSWORD) return setProblem("Use at least 8 characters for your new password.");
    if (password !== confirm) return setProblem("The two passwords do not match.");
    reset.mutate(
      { identifier: normalizeIdentifier(identifier), code, password, password_confirmation: confirm },
      {
        onSuccess: () => setStep("done"),
        onError: () => setProblem("That code did not work. Check it and try again, or ask for a new one."),
      },
    );
  };

  return (
    <AuthCenteredLayout>
      <AuthCard>
        <AnimatePresence mode="wait" initial={false}>
          {step === "ask" && (
            <motion.form
              key="ask"
              onSubmit={ask}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="flex flex-col gap-6"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-ember text-[#141514]">
                <Mail className="size-7" aria-hidden="true" />
              </span>
              <AuthHeading
                title="Reset your password"
                description="Enter your email or phone number and we will send you a 6-digit code."
              />
              <FormField label="Email or phone" htmlFor="fp-identifier">
                <TextInput
                  id="fp-identifier"
                  required
                  autoComplete="username"
                  placeholder="you@yourbusiness.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </FormField>
              {problem && <p role="alert" className="text-sm text-alert-ink">{problem}</p>}
              <PillButton type="submit" pending={forgot.isPending} arrow>
                Send the code
              </PillButton>
              <Link href={ROUTES.SIGN_IN} className="inline-flex min-h-11 items-center justify-center gap-1.5 text-sm font-semibold underline underline-offset-4">
                <ArrowLeft className="size-4" aria-hidden="true" /> Back to sign in
              </Link>
            </motion.form>
          )}

          {step === "reset" && (
            <motion.form
              key="reset"
              onSubmit={save}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="flex flex-col gap-6"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
                <KeyRound className="size-7" aria-hidden="true" />
              </span>
              <AuthHeading
                title="Choose a new password"
                description={`We sent a code to ${identifier.trim()}. Enter it below with your new password.`}
              />
              <FormField label="Code" htmlFor="fp-code">
                <OtpCodeInput id="fp-code" value={code} onChange={setCode} length={CODE_LENGTH} autoFocus />
              </FormField>
              <FormField label="New password" htmlFor="fp-password">
                <TextInput
                  id="fp-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </FormField>
              <FormField label="Confirm new password" htmlFor="fp-confirm">
                <TextInput
                  id="fp-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Type it again"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </FormField>
              {problem && <p role="alert" className="text-sm text-alert-ink">{problem}</p>}
              <PillButton type="submit" pending={reset.isPending} arrow>
                Save new password
              </PillButton>
              <button
                type="button"
                onClick={() => {
                  setStep("ask");
                  setCode("");
                  setProblem(null);
                }}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center text-sm font-semibold underline underline-offset-4"
              >
                Use a different email or phone
              </button>
            </motion.form>
          )}

          {step === "done" && (
            <motion.div
              key="done"
              role="status"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="flex flex-col items-center gap-6 text-center"
            >
              <span className="flex size-16 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
                <CheckCircle2 className="size-8" aria-hidden="true" />
              </span>
              <AuthHeading align="center" title="Password updated" description="You can now sign in with your new password." />
              <PillButtonLink href={ROUTES.SIGN_IN} arrow>
                Sign in
              </PillButtonLink>
            </motion.div>
          )}
        </AnimatePresence>
      </AuthCard>
    </AuthCenteredLayout>
  );
}
