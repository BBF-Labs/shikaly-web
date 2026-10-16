"use client";

import { ShieldCheck } from "lucide-react";
import { useId, useRef, useState } from "react";

import { NoticeBanner, PillButton } from "@/components/auth";
import { cn } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { SellKeypad, type TSellKeypadKey } from "./sell-keypad";

const PIN_MIN_LENGTH = 4;
const PIN_MAX_LENGTH = 6;

export interface IManagerPinRequest {
  /** What the manager is approving, e.g. "Approve a 15% discount". */
  title: string;
  /** Why it needs a manager, in a sentence or two. */
  summary: React.ReactNode;
  /** Expired items and refunds must record why. */
  reasonRequired: boolean;
  /** One-tap reasons that fill the field. */
  reasonSuggestions?: string[];
  /** The approve button's label, e.g. "Approve discount". */
  confirmLabel: string;
}

export interface ManagerPinDialogProps {
  request: IManagerPinRequest | null;
  onCancel: () => void;
  onSubmit: (values: { pin: string; reason: string }) => void;
  pending?: boolean;
  /** Why the last PIN was refused. */
  error?: string | null;
}

/**
 * The inline manager override: a manager (or owner) enters their 4-6 digit PIN on the cashier's
 * till, with a recorded reason where the action needs one. The page sends it to the approvals API;
 * the approver's name then shows on the line or sale it unlocked.
 */
export function ManagerPinDialog({ request, onCancel, onSubmit, pending, error }: ManagerPinDialogProps) {
  const pinId = useId();
  const reasonId = useId();
  const pinRef = useRef<HTMLInputElement>(null);
  const reasonRef = useRef<HTMLInputElement>(null);
  const [pin, setPin] = useState("");
  const [reason, setReason] = useState("");
  const [reasonMissing, setReasonMissing] = useState(false);

  const canSubmit = pin.length >= PIN_MIN_LENGTH && !pending;

  const pressKey = (key: TSellKeypadKey) => {
    if (key === "backspace") setPin((value) => value.slice(0, -1));
    else if (key === "clear") setPin("");
    else if (/^\d$/.test(key)) setPin((value) => (value.length < PIN_MAX_LENGTH ? value + key : value));
    pinRef.current?.focus();
  };

  const submit = (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!request || !canSubmit) return;
    if (request.reasonRequired && !reason.trim()) {
      setReasonMissing(true);
      reasonRef.current?.focus();
      return;
    }
    onSubmit({ pin, reason: reason.trim() });
    setPin("");
  };

  return (
    <SellDialog
      open={!!request}
      onOpenChange={(open) => !open && onCancel()}
      title={request?.title ?? "Manager approval"}
      description={request?.summary}
      icon={<ShieldCheck className="text-forest" aria-hidden="true" />}
      initialFocus={request?.reasonRequired ? reasonRef : pinRef}
    >
      <form id="manager-pin-form" onSubmit={submit} className="flex flex-col gap-4">
        {request?.reasonRequired && (
          <div className="flex flex-col gap-2">
            <label htmlFor={reasonId} className="text-sm font-semibold">
              Reason <span className="font-normal text-stone">(kept on record)</span>
            </label>
            <input
              ref={reasonRef}
              id={reasonId}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonMissing(false);
              }}
              aria-invalid={reasonMissing || undefined}
              aria-describedby={reasonMissing ? `${reasonId}-error` : undefined}
              placeholder="Why is this being allowed?"
              className="h-12 w-full rounded-xl bg-white px-3.5 text-base ring-1 ring-charcoal/10 outline-none placeholder:text-stone/80 focus-visible:ring-2 focus-visible:ring-ember aria-invalid:ring-2 aria-invalid:ring-alert-ink/70"
            />
            {reasonMissing && (
              <p id={`${reasonId}-error`} className="text-sm text-alert-ink">
                Add a reason before approving.
              </p>
            )}
            {!!request.reasonSuggestions?.length && (
              <div className="flex flex-wrap gap-2">
                {request.reasonSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      setReason(suggestion);
                      setReasonMissing(false);
                      pinRef.current?.focus();
                    }}
                    className="pressable min-h-10 rounded-full bg-white px-3.5 text-sm font-medium text-charcoal ring-1 ring-charcoal/10 outline-none hover:bg-sand focus-visible:ring-4 focus-visible:ring-ember/30"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor={pinId} className="text-sm font-semibold">
            Manager PIN
          </label>
          <input
            ref={pinRef}
            id={pinId}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={PIN_MAX_LENGTH}
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, PIN_MAX_LENGTH))}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${pinId}-error` : `${pinId}-hint`}
            className={cn(
              "h-16 w-full rounded-2xl bg-white text-center font-display text-3xl font-extrabold tracking-[0.6em] text-charcoal ring-1 ring-charcoal/10 outline-none focus-visible:ring-2 focus-visible:ring-ember aria-invalid:ring-2 aria-invalid:ring-alert-ink/70",
              error && "animate-shake motion-reduce:animate-none",
            )}
          />
          {error ? (
            <NoticeBanner live className="py-2.5">
              <span id={`${pinId}-error`}>{error}</span>
            </NoticeBanner>
          ) : (
            <p id={`${pinId}-hint`} className="text-xs text-stone">
              Managers and owners only. 4 to 6 digits.
            </p>
          )}
        </div>

        <SellKeypad label="Manager PIN keypad" variant="pin" onKey={pressKey} disabled={pending} />

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <PillButton variant="outline" onClick={onCancel} className="sm:flex-1">
            Cancel
          </PillButton>
          <PillButton type="submit" variant="dark" disabled={!canSubmit} pending={pending} className="sm:flex-1">
            {request?.confirmLabel ?? "Approve"}
          </PillButton>
        </div>
      </form>
    </SellDialog>
  );
}
