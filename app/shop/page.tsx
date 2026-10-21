"use client";

import { ArrowRight, ListChecks, QrCode, ShoppingBasket, Smartphone, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { PayFooter, PayShell } from "@/components/pay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeStoreCode } from "@/lib";

const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/;

const STEPS = [
  { icon: QrCode, title: "Scan or enter the code", text: "Use the QR at the counter, or type the store's shop code below." },
  { icon: ShoppingBasket, title: "Pick what you want", text: "Browse the store's products, search by name and add them to your cart." },
  { icon: Smartphone, title: "Send it to the cashier", text: "You get a pickup code. Tell the cashier and your items are ready to pay for." },
];

const FEATURES = [
  { icon: ListChecks, title: "Skip the queue", text: "Build your cart while you wait, so checkout at the till takes seconds." },
  { icon: Store, title: "Real prices, real stock", text: "You see exactly what the store sells and what it costs." },
];

export default function ShopLandingPage() {
  const router = useRouter();
  const inputId = useId();
  const [code, setCode] = useState("");
  const normalized = normalizeStoreCode(code);
  const valid = CODE_PATTERN.test(normalized);

  return (
    <PayShell>
      <section className="grid gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center">
        <div className="flex flex-col gap-5">
          <p className="w-fit rounded-full bg-ember-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-ember">Shop on your phone</p>
          <h1 className="text-balance font-display text-4xl font-extrabold tracking-tight sm:text-6xl">Build your cart before you reach the till.</h1>
          <p className="max-w-xl text-lg text-stone">Pick your items from the store&apos;s own catalogue, send them to the cashier, and pay at the counter when you&apos;re ready.</p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (valid) router.push(`/shop/${encodeURIComponent(normalized)}`);
          }}
          className="flex flex-col gap-4 rounded-[1.5rem] border-[1.5px] border-ink bg-white p-6 shadow-[3px_3px_0_var(--ink)] dark:bg-card sm:p-8"
        >
          <label htmlFor={inputId} className="text-lg font-extrabold">
            Enter the store&apos;s shop code
          </label>
          <Input
            id={inputId}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="e.g. OSU-MART"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className="h-14 rounded-[12px] text-lg font-semibold uppercase tracking-wider"
          />
          <Button type="submit" variant="accent" size="lg" disabled={!valid} className="h-14 rounded-full text-base font-bold">
            Open the shop
            <ArrowRight aria-hidden="true" />
          </Button>
          <p className="text-sm text-stone">You&apos;ll find the code on the sign at the counter, or scan the QR code instead.</p>
        </form>
      </section>

      <section aria-label="How it works" className="mt-6 grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <div key={step.title} className="flex flex-col gap-3 rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 dark:bg-card">
            <span className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-[12px] border-[1.5px] border-ink bg-sand shadow-[3px_3px_0_var(--ink)] dark:bg-muted">
                <step.icon className="size-5 text-ember" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-stone">Step {index + 1}</span>
            </span>
            <h2 className="text-lg font-extrabold">{step.title}</h2>
            <p className="text-sm text-stone">{step.text}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="flex items-start gap-4 rounded-[1.25rem] border-[1.5px] border-dashed border-border p-5">
            <feature.icon className="mt-0.5 size-6 shrink-0 text-ember" aria-hidden="true" />
            <div>
              <h2 className="font-extrabold">{feature.title}</h2>
              <p className="text-sm text-stone">{feature.text}</p>
            </div>
          </div>
        ))}
      </section>

      <PayFooter />
    </PayShell>
  );
}
