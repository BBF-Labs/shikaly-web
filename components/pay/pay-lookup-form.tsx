"use client";

import { useId, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidPayLookup, normalizePhoneLast4, type IPayLookupInput } from "@/lib";

import { PayCard } from "./pay-shell";

export interface PayLookupFormProps {
  submitting: boolean;
  error: string | null;
  onSubmit: (input: IPayLookupInput) => void;
}

export function PayLookupForm({ submitting, error, onSubmit }: PayLookupFormProps) {
  const storeId = useId();
  const orderId = useId();
  const phoneId = useId();
  const [storeCode, setStoreCode] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const input: IPayLookupInput = { storeCode, orderNumber, phoneDigits };

  return (
    <PayCard>
      <div className="space-y-1.5">
        <h1 className="text-xl font-extrabold">Find your order</h1>
        <p className="text-sm text-stone">Enter the details from your receipt or message to pay.</p>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(input);
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={storeId} className="text-sm font-semibold">
            Store code
          </label>
          <Input
            id={storeId}
            value={storeCode}
            onChange={(event) => setStoreCode(event.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className="h-12 rounded-[12px] text-base uppercase"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={orderId} className="text-sm font-semibold">
            Order number
          </label>
          <Input
            id={orderId}
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="h-12 rounded-[12px] text-base"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={phoneId} className="text-sm font-semibold">
            Last 4 digits of your phone number
          </label>
          <Input
            id={phoneId}
            value={phoneDigits}
            onChange={(event) => setPhoneDigits(normalizePhoneLast4(event.target.value))}
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            className="h-12 rounded-[12px] font-mono text-base tracking-widest"
          />
        </div>
        <RequestErrorBanner error={error ? { title: "We couldn't find that order", messages: [error] } : null} />
        <Button type="submit" variant="forest" pending={submitting} disabled={!isValidPayLookup(input)} className="h-12 rounded-[12px]">
          Find my order
        </Button>
      </form>
    </PayCard>
  );
}
