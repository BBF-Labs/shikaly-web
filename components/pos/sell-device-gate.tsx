"use client";

import { ArrowLeft, MonitorSmartphone } from "lucide-react";
import { useState } from "react";

import { FormField, NoticeBanner } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IBranch } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export interface SellDeviceGateProps {
  businessName: string;
  branches: IBranch[];
  defaultBranchId: string;
  canPair: boolean;
  canBackOffice?: boolean;
  /** True when the signed-in person has no PIN yet: they must set one before pairing. */
  requirePin?: boolean;
  onPair: (values: { branchId: string; name: string; pin?: string }) => void;
  pending: boolean;
  error?: string | null;
}

export function SellDeviceGate({
  businessName,
  branches,
  defaultBranchId,
  canPair,
  canBackOffice = false,
  requirePin = false,
  onPair,
  pending,
  error,
}: SellDeviceGateProps) {
  const [branchId, setBranchId] = useState(defaultBranchId);
  const [name, setName] = useState("Till 1");
  const [pin, setPin] = useState("");
  const [touched, setTouched] = useState(false);

  const effectiveBranchId = branchId || defaultBranchId || branches[0]?.id || "";
  const selectedBranch = branches.find((branch) => branch.id === effectiveBranchId);

  const nameError = touched && name.trim() === "" ? "Give this till a name, like Till 1 or Counter Till" : undefined;
  const branchError = touched && !effectiveBranchId ? "Choose the branch this till is in" : undefined;
  const pinMissing = requirePin && pin.trim().length === 0;
  const pinBad = pin.trim().length > 0 && !/^\d{4,6}$/.test(pin.trim());
  const pinError =
    touched && pinMissing
      ? "Set your PIN so you can sign in at this till."
      : touched && pinBad
        ? "Your PIN must be 4 to 6 numeric digits."
        : undefined;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream p-4 font-body text-charcoal dark:bg-background dark:text-foreground">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-[16px] border-[1.5px] border-ink bg-white p-6 text-center shadow-[4px_4px_0_var(--ink)] dark:border-border dark:bg-card dark:shadow-[4px_4px_0_var(--border)] sm:p-8">
        <span className="mx-auto flex size-16 items-center justify-center rounded-[12px] border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
          <MonitorSmartphone className="size-8" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink dark:text-foreground sm:text-3xl">
            Pair this device as a till
          </h1>
          <p className="text-sm leading-relaxed text-stone dark:text-muted-foreground">
            Sales, drawer floats, and offline queues in Shikaly must be bound to a registered till at {businessName}.
          </p>
        </div>

        {error && (
          <NoticeBanner live title="Couldn't pair this till">
            {error}
          </NoticeBanner>
        )}

        {!canPair ? (
          <div className="flex flex-col gap-4 text-left">
            <NoticeBanner title="Manager authorization needed">
              This computer or tablet has not been registered as a till yet. Ask an owner, administrator, or manager to sign in and pair this browser.
            </NoticeBanner>
            <div className="flex flex-col gap-2">
              <ButtonLink href={ROUTES.CASHIER_PIN_SIGN_IN} variant="forest" size="lg" className="w-full" arrow>
                Go to PIN sign-in
              </ButtonLink>
              {canBackOffice && (
                <ButtonLink href={ROUTES.DASHBOARD} variant="outline" size="lg" className="w-full" icon={<ArrowLeft aria-hidden="true" />}>
                  Back to dashboard
                </ButtonLink>
              )}
            </div>
          </div>
        ) : (
          <form
            noValidate
            className="flex flex-col gap-4 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              setTouched(true);
              if (name.trim() && effectiveBranchId && !pinMissing && !pinBad) {
                onPair({ branchId: effectiveBranchId, name: name.trim(), pin: pin.trim() || undefined });
              }
            }}
          >
            <FormField label="Branch" htmlFor="gate-pair-branch" error={branchError}>
              <Select
                value={effectiveBranchId}
                onValueChange={(val) => {
                  if (val) setBranchId(val);
                }}
              >
                <SelectTrigger id="gate-pair-branch" className={cn("h-11 rounded-[10px] border-[1.5px]", branchError && "border-alert-ink")}>
                  <SelectValue placeholder={branches.length === 0 ? "Loading branches…" : "Choose a branch"}>
                    {selectedBranch ? `${selectedBranch.name}${selectedBranch.is_main ? " (main)" : ""}` : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                      {branch.is_main ? " (main)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Till name" htmlFor="gate-pair-name" error={nameError}>
              <Input
                id="gate-pair-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={40}
                placeholder="e.g. Counter Till 1"
                className="h-11 rounded-[10px] border-[1.5px]"
              />
            </FormField>

            {requirePin && (
              <FormField label="Set your PIN (4–6 digits)" htmlFor="gate-pair-pin" error={pinError}>
                <Input
                  id="gate-pair-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pin}
                  aria-invalid={!!pinError}
                  onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
                  autoComplete="off"
                  placeholder="e.g. 1234"
                  className="h-11 rounded-[10px] border-[1.5px] font-mono tracking-widest"
                />
                <p className="mt-1 text-xs text-stone">You haven&apos;t set a PIN yet. You use it to sign in at a till.</p>
              </FormField>
            )}

            <div className="mt-2 flex flex-col gap-2">
              <Button
                type="submit"
                variant="forest"
                size="lg"
                pending={pending}
                className="w-full shadow-[3px_3px_0_var(--ink)] hover:-translate-x-px hover:-translate-y-px"
              >
                Pair this browser as till
              </Button>
              <ButtonLink
                href={ROUTES.DASHBOARD}
                variant="outline"
                size="lg"
                className="w-full"
                icon={<ArrowLeft aria-hidden="true" />}
              >
                Back to dashboard
              </ButtonLink>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
