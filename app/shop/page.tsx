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
  { icon: QrCode, title: "Scan or enter the code", text: "Use the QR at the counter, or type the store's shop code.", tone: "bg-(--lp-green) text-(--lp-green-ink)" },
  { icon: ShoppingBasket, title: "Pick what you want", text: "Browse the products, search by name and add them to your cart.", tone: "bg-(--lp-mint) text-(--lp-mint-ink)" },
  { icon: Smartphone, title: "Send it to the cashier", text: "You get a pickup code. Tell the cashier and your items are ready to pay for.", tone: "bg-(--lp-black) text-(--lp-black-ink)" },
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
      <section className="grid gap-2 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="flex flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-300 sm:p-10">
          <h1 className="text-balance text-[clamp(2.25rem,6vw,4.5rem)] leading-none font-semibold tracking-[-0.035em]">Build your cart before you reach the till.</h1>
          <p className="max-w-xl text-base leading-snug sm:text-xl">
            Pick your items from the store&apos;s own catalogue, send them to the cashier, and pay at the counter when you&apos;re ready.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (valid) router.push(`/shop/${encodeURIComponent(normalized)}`);
          }}
          className="flex flex-col justify-center gap-4 rounded-[1.25rem] bg-(--lp-surface) p-6 sm:p-10"
        >
          <label htmlFor={inputId} className="text-2xl font-semibold tracking-tight">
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
            className="h-14 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) px-5 text-base font-semibold uppercase"
          />
          <Button type="submit" variant="dark" disabled={!valid} className="h-14 w-full text-base">
            Open the shop
            <ArrowRight aria-hidden="true" />
          </Button>
          <p className="text-[0.9375rem] text-(--lp-muted)">You&apos;ll find the code on the sign at the counter, or scan the QR code instead.</p>
        </form>
      </section>

      <section aria-label="How it works" className="grid gap-2 sm:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.title} className={`flex min-h-44 flex-col justify-between gap-6 rounded-[1.25rem] p-5 ${step.tone}`}>
            <step.icon className="size-8" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{step.title}</h2>
              <p className="mt-1 text-[0.9375rem] opacity-80">{step.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-2 sm:grid-cols-2">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="flex items-start gap-4 rounded-[1.25rem] bg-(--lp-surface) p-5">
            <feature.icon className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="text-[0.9375rem] text-(--lp-muted)">{feature.text}</p>
            </div>
          </div>
        ))}
      </section>

      <PayFooter />
    </PayShell>
  );
}
