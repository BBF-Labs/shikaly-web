"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Landmark, LockKeyhole, Smartphone, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, PillButton, TextInput } from "@/components/auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IReviewNote, ISettlementAccount, ISettlementAccountRequest, TSettlementMethod } from "@/interface";
import { settlementAccountSchema, type SettlementAccountValues } from "@/lib";
import { useSettlementProviders } from "@/hooks/use-settlement-providers";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";
import { NO_NOTES, stepFieldMessages, type TStepIntent } from "./compliance-steps";
import { SettlementAccountSummary } from "./settlement-account-summary";
import { StepActions, VerifyStepCard } from "./verify-step-card";

const METHODS: { value: TSettlementMethod; label: string; hint: string; icon: LucideIcon }[] = [
  { value: "bank", label: "Bank account", hint: "Next business day", icon: Landmark },
  { value: "momo", label: "MoMo wallet", hint: "Same day, network fees apply", icon: Smartphone },
];

const FIELD_NAMES: Record<string, keyof SettlementAccountValues> = {
  method: "method",
  bank_code: "bankCode",
  momo_network: "momoNetwork",
  account_number: "accountNumber",
  account_name: "accountName",
};

export interface SettlementAccountStepProps {
  current: ISettlementAccount | null;
  /** `change`: replacing the account of a verified business, outside the wizard. */
  mode?: "wizard" | "change";
  /** A suggested account name (the business name) for a new account. */
  suggestedAccountName?: string;
  notes?: IReviewNote[];
  serverErrors?: Record<string, string[]>;
  onBack: () => void;
  /** A new account was entered; the page confirms it's the owner before saving. */
  onSubmit: (body: ISettlementAccountRequest, intent: TStepIntent) => void;
  /** The account on file stays as it is. */
  onKeep: (intent: TStepIntent) => void;
  pending?: boolean;
  focusHeading?: boolean;
}

/** Step 3: the bank account or MoMo wallet payouts settle into. Saving one needs a security check. */
export function SettlementAccountStep({
  current,
  mode = "wizard",
  suggestedAccountName = "",
  notes = NO_NOTES,
  serverErrors,
  onBack,
  onSubmit,
  onKeep,
  pending,
  focusHeading,
}: SettlementAccountStepProps) {
  const { banks, networks } = useSettlementProviders();
  const changing = mode === "change";
  // Open on the form when there is no account yet, or a reviewer flagged the one on file.
  const [editing, setEditing] = useState(
    () => !current || changing || notes.some((note) => note.step === "settlement_account"),
  );
  const [intent, setIntent] = useState<TStepIntent>("next");
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<SettlementAccountValues>({
    resolver: zodResolver(settlementAccountSchema),
    defaultValues: {
      method: current?.method ?? "bank",
      bankCode: current?.bank_code ?? "",
      momoNetwork: current?.momo_network ?? "",
      accountNumber: "",
      accountName: current?.account_name ?? suggestedAccountName,
    },
  });
  const method = useWatch({ control, name: "method" });
  const momoNetwork = useWatch({ control, name: "momoNetwork" });
  const bankCode = useWatch({ control, name: "bankCode" });
  const stepNotes = notes.filter((note) => note.step === "settlement_account");

  useEffect(() => {
    const messages = stepFieldMessages("settlement_account", serverErrors, notes);
    for (const [field, message] of Object.entries(messages)) {
      const name = FIELD_NAMES[field];
      if (name) setError(name, { type: "server", message });
    }
  }, [serverErrors, notes, setError]);

  const submit = (nextIntent: TStepIntent) =>
    handleSubmit((values) => {
      setIntent(nextIntent);
      onSubmit(
        {
          method: values.method,
          bank_code: values.method === "bank" ? values.bankCode : null,
          momo_network: values.method === "momo" && values.momoNetwork ? values.momoNetwork : null,
          account_number: values.accountNumber,
          account_name: values.accountName,
        },
        nextIntent,
      );
    });

  const keep = (nextIntent: TStepIntent) => () => {
    setIntent(nextIntent);
    onKeep(nextIntent);
  };

  return (
    <VerifyStepCard
      eyebrow={changing ? "Payouts" : "Step 3 of 4"}
      title={changing ? "Change settlement account" : "Settlement account"}
      description="Where your card and MoMo takings are paid. It should be in the business's name or the owner's."
      notes={stepNotes}
      focusHeading={focusHeading}
    >
      {!editing && current ? (
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold text-(--lp-muted)">On file</p>
          <SettlementAccountSummary account={current} className="bg-(--lp-bg)" />
          <button
            type="button"
            onClick={() => setEditing(true)}
            className={cn(COMPLIANCE_STYLES.TEXT_ACTION, "w-fit")}
          >
            Use a different account
          </button>
          <div className="mt-3 flex flex-col-reverse gap-3 border-t border-charcoal/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
              <PillButton size="md" variant="outline" className="sm:w-auto" onClick={onBack}>
                Back
              </PillButton>
              <button type="button" onClick={keep("exit")} className={cn(COMPLIANCE_STYLES.TEXT_ACTION, "justify-center py-2")}>
                Finish later
              </button>
            </div>
            <PillButton size="md" arrow className="sm:w-auto" onClick={keep("next")}>
              Keep this account
            </PillButton>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={submit("next")} className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-xs font-semibold text-(--lp-ink) sm:text-sm">Pay me into</legend>
            <div role="radiogroup" aria-label="Payout method" className="grid gap-2.5 sm:grid-cols-2">
              {METHODS.map(({ value, label, hint, icon: Icon }) => {
                const active = method === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setValue("method", value, { shouldDirty: true })}
                    className={cn(COMPLIANCE_STYLES.CHOICE, active ? COMPLIANCE_STYLES.CHOICE_ACTIVE : COMPLIANCE_STYLES.CHOICE_IDLE)}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-[1rem]",
                        active ? "bg-ember text-white" : "bg-(--lp-surface) text-(--lp-ink)",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-(--lp-ink)">{label}</span>
                      <span className="text-xs text-(--lp-muted)">{hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {method === "bank" ? (
            <FormField label="Bank" htmlFor="bankCode" error={errors.bankCode?.message}>
              <Select
                value={bankCode}
                onValueChange={(val) => {
                  if (val) {
                    setValue("bankCode", val, { shouldValidate: true, shouldDirty: true });
                  }
                }}
              >
                <SelectTrigger id="bankCode" className={cn(errors.bankCode && "border-alert-ink")}>
                  <SelectValue placeholder="Choose your bank" />
                </SelectTrigger>
                <SelectContent>
                  {banks.map((bank) => (
                    <SelectItem key={bank.code} value={bank.code}>
                      {bank.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          ) : (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-xs font-semibold text-(--lp-ink) sm:text-sm">MoMo network</legend>
              <div role="radiogroup" aria-label="MoMo network" className="grid grid-cols-3 gap-2">
                {networks.map((network) => {
                  const active = momoNetwork === network.code;
                  return (
                    <button
                      key={network.code}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setValue("momoNetwork", network.code, { shouldValidate: true, shouldDirty: true })}
                      className={cn(
                        "pressable h-11 rounded-[1rem] bg-card px-2 text-sm font-semibold ring-1 outline-none focus-visible:ring-2 focus-visible:ring-ember",
                        active ? "text-(--lp-ink) ring-2 ring-ember" : "text-(--lp-ink)/80 ring-charcoal/10 hover:ring-charcoal/25",
                      )}
                    >
                      {network.name}
                    </button>
                  );
                })}
              </div>
              {errors.momoNetwork && <p className="text-xs text-alert-ink sm:text-sm">{errors.momoNetwork.message}</p>}
            </fieldset>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label={method === "bank" ? "Account number" : "Wallet number"}
              htmlFor="accountNumber"
              error={errors.accountNumber?.message}
            >
              <TextInput
                id="accountNumber"
                inputMode="numeric"
                autoComplete="off"
                placeholder={method === "bank" ? "1234567890123" : "024 123 4567"}
                invalid={!!errors.accountNumber}
                className="font-mono"
                {...register("accountNumber")}
              />
            </FormField>
            <FormField label="Name on the account" htmlFor="accountName" error={errors.accountName?.message}>
              <TextInput
                id="accountName"
                autoComplete="off"
                placeholder="Registered account name"
                invalid={!!errors.accountName}
                {...register("accountName")}
              />
            </FormField>
          </div>

          <p className="flex items-start gap-2.5 rounded-[1rem] bg-(--lp-surface) px-4 py-3 text-xs leading-relaxed text-(--lp-ink)/80">
            <LockKeyhole className="mt-0.5 size-4 shrink-0 text-ember" aria-hidden="true" />
            To protect your money, saving a new account asks you to confirm it&apos;s you with your authenticator
            app or password.
          </p>

          {current && !changing && (
            <button type="button" onClick={() => setEditing(false)} className={cn(COMPLIANCE_STYLES.TEXT_ACTION, "-mt-2 w-fit")}>
              Keep the account on file instead
            </button>
          )}

          <StepActions
            onBack={onBack}
            onSaveAndExit={changing ? undefined : submit("exit")}
            submitLabel={changing ? "Confirm and save" : "Confirm and continue"}
            backLabel={changing ? "Cancel" : "Back"}
            pending={pending}
            pendingAction={intent}
          />
        </form>
      )}
    </VerifyStepCard>
  );
}
