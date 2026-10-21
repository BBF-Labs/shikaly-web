"use client";

import { Search } from "lucide-react";
import { useId, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidPayLookup } from "@/lib";
import type { IPayLookupInput } from "@/lib";

import { PayCard } from "./pay-shell";

export interface PayLookupFormProps {
  submitting: boolean;
  error: string | null;
  onSubmit: (input: IPayLookupInput) => void;
}

export function PayLookupForm({ submitting, error, onSubmit }: PayLookupFormProps) {
  const queryId = useId();
  const [query, setQuery] = useState("");
  const input: IPayLookupInput = { query };

  return (
    <PayCard>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
          <Search className="size-7 text-ember" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold">Find your order</h1>
          <p className="text-sm text-stone">Enter your phone number or your order number to pay.</p>
        </div>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (isValidPayLookup(input)) onSubmit(input);
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={queryId} className="text-sm font-semibold">
            Phone number or order number
          </label>
          <Input
            id={queryId}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            placeholder="e.g. 024 123 4567 or ORD-0042"
            className="h-12 rounded-[12px] text-base"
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
