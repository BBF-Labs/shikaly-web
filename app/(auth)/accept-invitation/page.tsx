"use client";

import { CheckCircle2, LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

import {
  AuthCard,
  AuthCenteredLayout,
  AuthHeading,
  FormField,
  IconBadge,
  PillButton,
  PillButtonLink,
  PromptLine,
  TextInput,
  TextLink,
} from "@/components/auth";
import { useAcceptInvitationMutation } from "@/hooks/use-staff";
import { describeRequestError, ROUTES } from "@/lib";

const EASE = [0.23, 1, 0.32, 1] as const;

function AcceptInvitationContent() {
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token") ?? "";

  const [token, setToken] = useState(tokenFromUrl);
  const [name, setName] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const acceptMutation = useAcceptInvitationMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      toast.error("Invitation token is required");
      return;
    }

    try {
      await acceptMutation.mutateAsync({
        token: token.trim(),
        name: name.trim() || undefined,
      });
      setIsSuccess(true);
      toast.success("Invitation accepted successfully!");
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to accept invitation. It may have expired or is invalid.");
    }
  };

  if (isSuccess) {
    return (
      <AuthCenteredLayout>
        <AuthCard>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="flex flex-col items-center text-center"
          >
            <IconBadge>
              <CheckCircle2 strokeWidth={1.75} />
            </IconBadge>
            <AuthHeading
              align="center"
              className="mt-6"
              title="Welcome to the team"
              description="Your staff invitation has been accepted. You can now sign in to your business account."
            />
            <div className="mt-8 w-full">
              <PillButtonLink href={ROUTES.SIGN_IN} arrow>
                Proceed to sign in
              </PillButtonLink>
            </div>
          </motion.div>
        </AuthCard>
      </AuthCenteredLayout>
    );
  }

  return (
    <AuthCenteredLayout>
      <AuthCard>
        <AuthHeading
          title="Join your team"
          description="Accept your staff invitation to access business registers, POS, and inventory."
        />

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
          <FormField label="Your full name" htmlFor="staff-name">
            <TextInput
              id="staff-name"
              type="text"
              placeholder="e.g. Ama Mensah"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={acceptMutation.isPending}
            />
          </FormField>

          <FormField label="Invitation token" htmlFor="invitation-token">
            <TextInput
              id="invitation-token"
              type="text"
              placeholder="Paste invitation token here"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              className="font-mono"
              disabled={acceptMutation.isPending}
            />
          </FormField>

          <PillButton
            type="submit"
            arrow
            pending={acceptMutation.isPending}
            disabled={!token.trim()}
            className="mt-2"
          >
            {acceptMutation.isPending ? "Verifying invitation" : "Accept invitation and join"}
          </PillButton>

          <PromptLine>
            Already set up? <TextLink href={ROUTES.SIGN_IN}>Sign in to your account</TextLink>
          </PromptLine>
        </form>
      </AuthCard>
    </AuthCenteredLayout>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-(--lp-bg)">
          <LoaderCircle className="size-8 animate-spin text-(--lp-ink)" />
        </div>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
