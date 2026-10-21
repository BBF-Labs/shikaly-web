"use client";

import {
  KeyRound,
  LockKeyhole,
  MonitorSmartphone,
  Printer,
  RefreshCw,
  ShieldCheck,
  Unlink,
} from "lucide-react";
import { useState } from "react";

import { Eyebrow, FormField, NoticeBanner, StepList } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IBranch, IPairedDevice } from "@/interface";
import { ROUTES } from "@/lib";
import { cn, formatDateTime } from "@/lib/utils";

const DEFAULT_TERMINAL_NAME = "Till 1";
const TERMINAL_NAME_MAX_LENGTH = 40;

export interface DevicePairFormProps {
  businessName: string;
  branches: IBranch[];
  defaultBranchId: string;
  /** This browser's current pairing, if it already is a till. */
  pairedDevice: IPairedDevice | null;
  /** Owners, admins and managers pair tills; everyone else sees why they can't. */
  canPair: boolean;
  /** True when the signed-in person has no PIN yet: they must set one before this till is paired. */
  requirePin?: boolean;
  onPair: (values: { branchId: string; name: string; pin?: string }) => void;
  pending: boolean;
  error?: string | null;
  /** Signs the owner out and opens the PIN keypad on this till. */
  onOpenTill: () => void;
  onUnpair: () => void;
}

const CARD_CLASS = "rounded-[1.75rem] bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-8";

function PairedCard({
  device,
  onOpenTill,
  onStartRepair,
  onUnpairClick,
}: {
  device: IPairedDevice;
  onOpenTill: () => void;
  onStartRepair: () => void;
  onUnpairClick: () => void;
}) {
  return (
    <section aria-labelledby="paired-title" className={CARD_CLASS}>
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink [&_svg]:size-6">
          <ShieldCheck />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="paired-title" className="font-display text-2xl font-extrabold tracking-tight">
              This browser is {device.name}
            </h2>
            <span className="inline-flex items-center rounded-md bg-mint/30 px-2.5 py-0.5 text-xs font-bold text-forest">
              Active Register
            </span>
          </div>
          <p className="mt-1 text-[0.9375rem] text-stone">
            Paired to <strong className="text-charcoal">{device.branch_name}</strong>, {device.business_name}
            {device.paired_at ? ` · ${formatDateTime(device.paired_at)}` : ""}.
          </p>
        </div>
      </div>
      <p className="mt-5 rounded-[12px] bg-sand px-4 py-3 text-sm">
        Cashiers unlock it with their PIN. To ring up sales or start a shift, lock the browser or open the till.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button variant="accent" size="lg" className="sm:w-auto" icon={<LockKeyhole aria-hidden="true" />} onClick={onOpenTill}>
          Lock and open the till
        </Button>
        <Button variant="outline" size="lg" className="sm:w-auto" icon={<RefreshCw aria-hidden="true" />} onClick={onStartRepair}>
          Re-pair this device
        </Button>
        <ButtonLink variant="outline" size="lg" className="sm:w-auto" icon={<Printer aria-hidden="true" />} href={ROUTES.DEVICES}>
          Receipt printer setup
        </ButtonLink>
        <Button variant="ghost" size="lg" className="sm:w-auto text-ember hover:bg-ember/10" icon={<Unlink aria-hidden="true" />} onClick={onUnpairClick}>
          Unpair this browser
        </Button>
      </div>
    </section>
  );
}

export function DevicePairForm({
  businessName,
  branches,
  defaultBranchId,
  pairedDevice,
  canPair,
  requirePin = false,
  onPair,
  pending,
  error,
  onOpenTill,
  onUnpair,
}: DevicePairFormProps) {
  const [isRepairing, setIsRepairing] = useState(false);
  const [showUnpairConfirm, setShowUnpairConfirm] = useState(false);

  const [branchId, setBranchId] = useState(pairedDevice?.branch_id || defaultBranchId);
  const [name, setName] = useState(pairedDevice?.name || DEFAULT_TERMINAL_NAME);
  const [pin, setPin] = useState("");
  const [touched, setTouched] = useState(false);

  const effectiveBranchId = branchId || defaultBranchId || branches[0]?.id || "";
  const selectedBranch = branches.find((branch) => branch.id === effectiveBranchId);
  const nameError = touched && name.trim() === "" ? "Give this till a name, like Till 1 or Front counter" : undefined;
  const branchError = touched && !effectiveBranchId ? "Choose the branch this till is in" : undefined;
  const pinMissing = requirePin && pin.trim().length === 0;
  const pinError =
    touched && pinMissing
      ? "Set your PIN so you can sign in at this till."
      : touched && pin.trim().length > 0 && !/^\d{4,6}$/.test(pin.trim())
        ? "Cashier PIN must be 4 to 6 numeric digits."
        : undefined;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (name.trim() && effectiveBranchId && !pinMissing && (!pin.trim() || /^\d{4,6}$/.test(pin.trim()))) {
      onPair({
        branchId: effectiveBranchId,
        name: name.trim(),
        pin: pin.trim() || undefined,
      });
    }
  };

  const handleStartRepair = () => {
    if (pairedDevice) {
      setName(pairedDevice.name);
      setBranchId(pairedDevice.branch_id);
    }
    setIsRepairing(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Eyebrow className="text-ember">Tills</Eyebrow>
        <h1 className="font-display text-[2rem] leading-[1.05] font-extrabold tracking-tight sm:text-[2.5rem]">
          {pairedDevice && !isRepairing ? "Registered Counter Till" : "Pair this device as a till"}
        </h1>
        <p className="max-w-2xl text-[0.9375rem] text-stone">
          Use this on the computer or tablet at the counter. Once paired, cashiers at {businessName} sign
          in with a quick PIN instead of a password.
        </p>
      </div>

      {pairedDevice && !isRepairing && (
        <PairedCard
          device={pairedDevice}
          onOpenTill={onOpenTill}
          onStartRepair={handleStartRepair}
          onUnpairClick={() => setShowUnpairConfirm(true)}
        />
      )}

      {(!pairedDevice || isRepairing) && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-6">
          <section aria-labelledby="pair-form-title" className={CARD_CLASS}>
            <div className="flex items-center justify-between">
              <h2 id="pair-form-title" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
                <MonitorSmartphone className="size-5 text-ember" aria-hidden="true" />
                {isRepairing ? "Re-pair this device" : "Till details"}
              </h2>
              {isRepairing && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsRepairing(false)}
                  className="text-xs text-stone hover:text-charcoal"
                >
                  Cancel re-pair
                </Button>
              )}
            </div>
            {!canPair ? (
              <NoticeBanner className="mt-5" title="Ask your manager">
                Only the owner, an admin or a manager can pair a till.
              </NoticeBanner>
            ) : (
              <form
                noValidate
                className="mt-5 flex flex-col gap-5"
                onSubmit={handleSubmit}
              >
                <FormField label="Branch" htmlFor="pair-branch" error={branchError}>
                  <Select
                    value={effectiveBranchId}
                    onValueChange={(val) => {
                      if (val) setBranchId(val);
                    }}
                  >
                    <SelectTrigger id="pair-branch" className={cn("h-12", branchError && "border-alert-ink")}>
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

                <FormField label="Till name" htmlFor="pair-name" error={nameError}>
                  <Input
                    id="pair-name"
                    value={name}
                    maxLength={TERMINAL_NAME_MAX_LENGTH}
                    aria-invalid={!!nameError}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="off"
                    placeholder="e.g. Till 1 or Front Counter"
                    className="h-12 rounded-[12px]"
                  />
                </FormField>

                <FormField
                  label={requirePin ? "Set your PIN (4–6 digits)" : "Your Personal Staff PIN (4–6 digits)"}
                  htmlFor="pair-pin"
                  error={pinError}
                >
                  <Input
                    id="pair-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    aria-invalid={!!pinError}
                    onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
                    autoComplete="off"
                    placeholder="e.g. 1234"
                    className="h-12 rounded-[12px] font-mono tracking-widest"
                  />
                  <p className="text-xs text-stone mt-1">
                    {requirePin ? "You haven't set a PIN yet. Choose 4–6 digits now. You use it to sign in at a till." : "PINs are tied to individual staff profiles. Leave blank to keep your existing PIN, or enter 4–6 digits to set or update your personal PIN."}
                  </p>
                </FormField>

                {error && <NoticeBanner live>{error}</NoticeBanner>}

                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="h-14 w-full rounded-[14px] text-base font-bold"
                  pending={pending}
                  icon={<KeyRound aria-hidden="true" />}
                >
                  {isRepairing ? "Update & re-pair this device" : "Pair this device"}
                </Button>
              </form>
            )}
          </section>

          <section aria-labelledby="pair-how-title" className="rounded-[1.75rem] bg-forest p-5 text-white sm:p-8">
            <h2 id="pair-how-title" className="font-display text-xl font-extrabold tracking-tight">
              How it works
            </h2>
            <StepList
              className="mt-5"
              current={pairedDevice ? 2 : 0}
              steps={[
                "Pick the branch and name the till.",
                "Set your 4–6 digit PIN so you can unlock the register immediately.",
                "This browser securely stores its till key so it remembers where it is.",
              ]}
            />
          </section>
        </div>
      )}

      {/* CONFIRM UNPAIR MODAL */}
      {pairedDevice && (
        <ConfirmDialog
          open={showUnpairConfirm}
          onOpenChange={setShowUnpairConfirm}
          title={`Unpair till ${pairedDevice.name}?`}
          description="This browser will no longer be authorized as a counter till. Cashiers will not be able to sign in with their PIN on this device until it is paired again."
          confirmLabel="Unpair till"
          cancelLabel="Keep paired"
          variant="destructive"
          onConfirm={() => {
            setShowUnpairConfirm(false);
            onUnpair();
          }}
        />
      )}
    </div>
  );
}
