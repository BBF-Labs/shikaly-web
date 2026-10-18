"use client";

import { CheckCircle2, ChevronRight, KeyRound, LoaderCircle, UserCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

import { AuthCard, AuthCenteredLayout, AuthHeading, Eyebrow } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAcceptInvitationMutation } from "@/hooks/use-staff";
import { describeRequestError, ROUTES } from "@/lib";

function AcceptInvitationContent() {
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
        <AuthCard className="border-[1.5px] border-border shadow-[3px_3px_0_var(--ink)]">
          <div className="flex flex-col items-center text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-forest/10 text-forest border-[1.5px] border-forest/20 mb-4">
              <CheckCircle2 className="size-8" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Welcome to the Team!
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm">
              Your staff invitation has been accepted. You can now log into your business account.
            </p>
            <div className="mt-8 w-full">
              <Link href={ROUTES.SIGN_IN} className="w-full">
                <Button
                  className="w-full h-11 border-[1.5px] border-border shadow-[3px_3px_0_var(--ink)] hover:-translate-y-0.5 transition-transform"
                >
                  Proceed to Sign In
                  <ChevronRight className="ml-2 size-4" />
                </Button>
              </Link>
            </div>
          </div>
        </AuthCard>
      </AuthCenteredLayout>
    );
  }

  return (
    <AuthCenteredLayout>
      <AuthCard className="border-[1.5px] border-border shadow-[3px_3px_0_var(--ink)]">
        <div className="mb-2">
          <Eyebrow className="text-forest">Staff Onboarding</Eyebrow>
        </div>
        <AuthHeading
          title="Join Your Team"
          description="Accept your staff invitation to access business registers, POS, and inventory."
        />

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="staff-name" className="text-xs font-bold text-foreground">
              Your Full Name
            </Label>
            <Input
              id="staff-name"
              type="text"
              placeholder="e.g. Ama Mensah"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-[1.5px] border-border text-sm"
              disabled={acceptMutation.isPending}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="invitation-token" className="text-xs font-bold text-foreground">
              Invitation Token
            </Label>
            <Input
              id="invitation-token"
              type="text"
              placeholder="Paste invitation token here"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              className="font-mono text-xs border-[1.5px] border-border"
              disabled={acceptMutation.isPending}
            />
          </div>

          <Button
            type="submit"
            disabled={acceptMutation.isPending || !token.trim()}
            className="mt-3 w-full h-11 border-[1.5px] border-border shadow-[3px_3px_0_var(--ink)] hover:-translate-y-0.5 transition-transform font-bold"
          >
            {acceptMutation.isPending ? (
              <span className="flex items-center gap-2">
                <LoaderCircle className="size-4 animate-spin" />
                Verifying Invitation...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserCheck className="size-4" />
                Accept Invitation & Join
              </span>
            )}
          </Button>

          <div className="mt-4 pt-4 border-t border-border/40 text-center">
            <Link
              href={ROUTES.SIGN_IN}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
            >
              <KeyRound className="size-3.5" />
              Already set up? Sign in to your account
            </Link>
          </div>
        </form>
      </AuthCard>
    </AuthCenteredLayout>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-sand-light dark:bg-background">
          <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
        </div>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
