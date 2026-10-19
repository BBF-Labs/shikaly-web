"use client";

import { MapPin, Store } from "lucide-react";
import { useState } from "react";

import { FormField, NoticeBanner, fieldErrorId } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const CARD_CLASS =
  "w-full max-w-[25rem] rounded-[1.75rem] bg-white px-5 py-7 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:px-8 sm:py-9";

function StepHeading({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-2xl bg-mint text-mint-ink [&_svg]:size-6"
      >
        {icon}
      </span>
      <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight">{title}</h1>
      <p className="text-sm text-stone sm:text-base">{description}</p>
    </div>
  );
}

export interface KioskBusinessCodeFormProps {
  defaultCode?: string;
  /** Receives the code as typed; the page normalizes it. */
  onSubmit: (code: string) => void;
  pending: boolean;
  /** Why the lookup failed. */
  error?: string | null;
  footer?: React.ReactNode;
}

/** An unpaired till's first step: which shop is this? Asks for the business code. */
export function KioskBusinessCodeForm({ defaultCode = "", onSubmit, pending, error, footer }: KioskBusinessCodeFormProps) {
  const [code, setCode] = useState(defaultCode);
  const [touched, setTouched] = useState(false);
  const missing = code.trim() === "";
  const fieldError = touched && missing ? "Enter your shop's business code" : undefined;

  return (
    <section className={CARD_CLASS}>
      <StepHeading
        icon={<Store />}
        title="Which shop is this?"
        description="This till isn't paired yet. Enter your shop's business code to sign in with your PIN."
      />
      <form
        noValidate
        className="mt-7 flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          setTouched(true);
          if (!missing) onSubmit(code);
        }}
      >
        <FormField label="Business code" htmlFor="business-code" error={fieldError}>
          <Input
            id="business-code"
            name="business_code"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            aria-invalid={!!fieldError}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="e.g. SHKLY-MYSHOP"
            className="h-14 font-display text-xl font-extrabold tracking-wide uppercase sm:h-14 lg:h-14 xl:h-14"
            autoFocus
            aria-describedby={fieldError ? fieldErrorId("business-code") : "business-code-hint"}
          />
          <p id="business-code-hint" className="text-xs text-stone">
            The owner set it up when they opened the shop. It&apos;s on the dashboard too.
          </p>
        </FormField>
        {error && <NoticeBanner live>{error}</NoticeBanner>}
        <Button type="submit" variant="accent" size="lg" className="h-14 w-full rounded-[14px] text-base font-bold" pending={pending} arrow>
          Continue
        </Button>
      </form>
      {footer && <div className="mt-6 flex flex-col items-center gap-2 text-sm">{footer}</div>}
    </section>
  );
}

export interface KioskBranchPickerProps {
  businessName: string;
  branches: { id: string; name: string; is_main: boolean }[];
  onSelect: (branchId: string) => void;
  footer?: React.ReactNode;
}

/** An unpaired till's second step, for a shop with more than one branch: which branch is this till in? */
export function KioskBranchPicker({ businessName, branches, onSelect, footer }: KioskBranchPickerProps) {
  return (
    <section className={CARD_CLASS}>
      <StepHeading icon={<MapPin />} title="Which branch?" description={`Choose where this till is, at ${businessName}.`} />
      <ul className="mt-7 flex flex-col gap-2.5">
        {branches.map((branch) => (
          <li key={branch.id}>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => onSelect(branch.id)}
              className="flex min-h-16 w-full items-center justify-start gap-3 rounded-2xl bg-sand px-4 text-left border-transparent hover:border-ink hover:bg-ember-soft/60"
            >
              <MapPin className="size-5 shrink-0 text-ember" aria-hidden="true" />
              <span className="flex-1 font-display text-lg font-extrabold tracking-tight">{branch.name}</span>
              {branch.is_main && (
                <span className="rounded-[6px] bg-mint px-2 py-0.5 text-xs font-semibold text-mint-ink">Main</span>
              )}
            </Button>
          </li>
        ))}
      </ul>
      {footer && <div className="mt-6 flex flex-col items-center gap-2 text-sm">{footer}</div>}
    </section>
  );
}
