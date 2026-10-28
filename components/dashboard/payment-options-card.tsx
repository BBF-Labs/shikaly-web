"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPaymentOptions, IUpdatePaymentOptionsRequest } from "@/interface";
import { describeFeeExample, formatFeePercent } from "@/lib";

export interface PaymentOptionsCardProps {
  options: IPaymentOptions | undefined;
  canEdit: boolean;
  canEditFeeBearer: boolean;
  currency: string | null;
  exponent: number;
  saving: boolean;
  error: string | null;
  onSave: (body: IUpdatePaymentOptionsRequest) => void;
}

function Switch({ label, hint, checked, disabled, onChange }: { label: string; hint: string; checked: boolean; disabled: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-[1rem] border-0 bg-card p-4">
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block text-xs text-(--lp-muted)">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-5 shrink-0 accent-[var(--forest)]" />
    </label>
  );
}

/** Which ways a customer can pay when a sale is sent to their screen. The customer picks; the cashier doesn't. */
export function PaymentOptionsCard({ options, canEdit, canEditFeeBearer, currency, exponent, saving, error, onSave }: PaymentOptionsCardProps) {
  const [online, setOnline] = useState(true);
  const [manualMomo, setManualMomo] = useState(true);
  const [split, setSplit] = useState(true);
  const [number, setNumber] = useState("");
  const [selfCheckout, setSelfCheckout] = useState(false);
  const [customerPaysFee, setCustomerPaysFee] = useState(false);

  useEffect(() => {
    if (!options) return;
    setOnline(options.online);
    setManualMomo(options.manual_momo);
    setSplit(options.split);
    setNumber(options.manual_momo_number ?? "");
    setSelfCheckout(options.self_checkout);
    setCustomerPaysFee(options.fee_bearer === "customer");
  }, [options]);

  const locked = !canEdit || saving || !options;
  const feeBp = options?.platform_fee_bp ?? 0;
  const example = currency ? describeFeeExample(customerPaysFee, feeBp, currency, exponent) : null;

  return (
    <section className="flex flex-col gap-4 rounded-[1.25rem] border-0 bg-card p-5 sm:p-6">
      <div>
        <h2 className="font-heading text-lg font-semibold">How customers pay on their screen</h2>
        <p className="text-sm text-(--lp-muted)">When you send a sale to the customer screen, the customer picks from these. Cash is always paid at the till.</p>
      </div>

      <Switch label="Pay online" hint="Card or MoMo through your payment provider." checked={online} disabled={locked} onChange={setOnline} />
      <Switch label="Pay to our MoMo number" hint="The customer sends money to your number, then you confirm it at the till." checked={manualMomo} disabled={locked} onChange={setManualMomo} />
      {manualMomo && (
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Your MoMo number</span>
          <Input value={number} onChange={(event) => setNumber(event.target.value)} placeholder="055 123 4567" inputMode="tel" disabled={locked} className="h-11 max-w-xs rounded-[1rem]" />
          <span className="text-xs text-(--lp-muted)">Customers only see this option once a number is added.</span>
        </label>
      )}
      <Switch label="Split the bill" hint="Let a group share one bill between several payers." checked={split} disabled={locked} onChange={setSplit} />

      <Switch
        label="Let customers pay on their own phone"
        hint="Customers build a cart on the shop link and pay online, then collect at the counter. Medicines that need a pharmacist stay blocked until one approves. Cash is always paid at the till."
        checked={selfCheckout}
        disabled={locked || !online}
        onChange={setSelfCheckout}
      />

      <div className="flex flex-col gap-2">
        <Switch
          label="Customers pay the platform fee"
          hint={`The ${formatFeePercent(feeBp)} platform fee on card and MoMo payments is added to what the customer pays, instead of coming out of your payout.`}
          checked={customerPaysFee}
          disabled={locked || !canEditFeeBearer}
          onChange={setCustomerPaysFee}
        />
        {example && (
          <p className="px-1 text-sm" aria-live="polite">
            <span className="font-semibold">{example.headline}.</span> <span className="text-(--lp-muted)">{example.detail}</span>
          </p>
        )}
        {canEdit && !canEditFeeBearer && <p className="px-1 text-xs text-(--lp-muted)">Only the business owner or an administrator can change who pays the fee.</p>}
      </div>

      {error && (
        <p role="alert" className="text-sm font-semibold text-alert-ink">
          {error}
        </p>
      )}

      {canEdit ? (
        <Button type="button" variant="forest" pending={saving} disabled={locked} onClick={() => onSave({ online, manual_momo: manualMomo, split, manual_momo_number: number.trim() || null, self_checkout: online && selfCheckout, ...(canEditFeeBearer ? { fee_bearer: customerPaysFee ? "customer" : "merchant" } : {}) })} className="h-11 self-start rounded-[1rem] px-6">
          Save
        </Button>
      ) : (
        <p className="text-xs text-(--lp-muted)">Only an owner or manager can change these.</p>
      )}
    </section>
  );
}
