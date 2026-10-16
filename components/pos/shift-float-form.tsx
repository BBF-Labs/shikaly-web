"use client";

import { Banknote, Clock3, MapPin, MonitorSmartphone, UserRound } from "lucide-react";
import { useEffect } from "react";

import { Eyebrow, NoticeBanner, PillButton } from "@/components/auth";
import { CEDI_CODE, cediAmountFormatter, cn, formatGHS } from "@/lib/utils";

import { PinKeypad } from "./pin-keypad";

/** The quick-add chips, in pesewas. */
const QUICK_AMOUNTS_MINOR = [5000, 10000, 20000, 50000] as const;

export interface ShiftFloatFormProps {
  cashierName: string;
  branchName: string;
  terminalName: string;
  /** "14 Oct 2026" and "08:02", already formatted. */
  dateLabel: string;
  timeLabel: string;
  /** The typed amount in cedis, as keyed ("150.5"). */
  entry: string;
  /** The same amount in pesewas. */
  amountMinor: number;
  /** A digit, ".", or "backspace". */
  onKey: (key: string) => void;
  onAdd: (amountMinor: number) => void;
  onClear: () => void;
  onSubmit: () => void;
  pending: boolean;
  error?: string | null;
}

function FactRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest-raised [&_svg]:size-[1.125rem]">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold tracking-wide text-forest-muted uppercase">{label}</dt>
        <dd className="truncate text-base font-semibold">{value}</dd>
      </div>
    </div>
  );
}

/** The amount as it's being keyed: "150.5" shows as "150.50" while the cashier is still typing. */
function displayAmount(entry: string, amountMinor: number): string {
  if (entry === "") return cediAmountFormatter.format(0);
  if (entry.includes(".")) {
    const [whole, decimals = ""] = entry.split(".");
    return `${cediAmountFormatter.format(Number(whole || "0")).split(".")[0]}.${decimals.padEnd(2, "0")}`;
  }
  return cediAmountFormatter.format(amountMinor / 100);
}

/**
 * C2: the cashier counts the cash already in the drawer and keys it in, with a big keypad and
 * quick GH₵ 50/100/200/500 chips, then opens the shift.
 */
export function ShiftFloatForm({
  cashierName,
  branchName,
  terminalName,
  dateLabel,
  timeLabel,
  entry,
  amountMinor,
  onKey,
  onAdd,
  onClear,
  onSubmit,
  pending,
  error,
}: ShiftFloatFormProps) {
  useEffect(() => {
    if (pending) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (/^\d$/.test(event.key) || event.key === ".") onKey(event.key);
      else if (event.key === ",") onKey(".");
      else if (event.key === "Backspace") onKey("backspace");
      else if (event.key === "Escape" || event.key === "Delete") onClear();
      else if (event.key === "Enter") {
        if (event.target instanceof HTMLButtonElement) return;
        onSubmit();
      } else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pending, onKey, onClear, onSubmit]);

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-6">
      <section aria-labelledby="float-title" className="flex flex-col gap-6 rounded-[1.75rem] bg-forest p-6 text-white sm:p-8">
        <div className="flex flex-col gap-3">
          <Eyebrow className="text-ember-soft">Start of shift</Eyebrow>
          <h1 id="float-title" className="font-display text-[2rem] leading-[1.05] font-extrabold tracking-tight sm:text-[2.5rem]">
            Count your opening float
          </h1>
          <p className="max-w-sm text-[0.9375rem] leading-relaxed text-white/80">
            Count the cash already in the drawer before your first sale. It&apos;s what your cash-up starts
            from at the end of the shift.
          </p>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <FactRow icon={<UserRound />} label="Cashier" value={cashierName} />
          <FactRow icon={<MapPin />} label="Branch" value={branchName} />
          <FactRow icon={<MonitorSmartphone />} label="Terminal" value={terminalName} />
          <FactRow icon={<Clock3 />} label="Opening at" value={`${timeLabel} · ${dateLabel}`} />
        </dl>
      </section>

      <section aria-label="Opening float" className="flex flex-col gap-5 rounded-[1.75rem] bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-8">
        <div className="flex flex-col gap-1 rounded-2xl bg-sand px-5 py-4">
          <p id="float-amount-label" className="flex items-center gap-2 text-sm font-semibold text-stone">
            <Banknote className="size-4" aria-hidden="true" />
            Cash in drawer
          </p>
          <output
            aria-labelledby="float-amount-label"
            aria-live="polite"
            className="flex items-baseline gap-2 font-display font-extrabold tracking-tight tabular-nums"
          >
            <span className="text-xl text-stone">{CEDI_CODE}</span>
            <span className={cn("text-[2.75rem] leading-none sm:text-[3.25rem]", entry === "" && "text-charcoal/30")}>
              {displayAmount(entry, amountMinor)}
            </span>
          </output>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Add an amount">
          {QUICK_AMOUNTS_MINOR.map((amount) => (
            <button
              key={amount}
              type="button"
              disabled={pending}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onAdd(amount)}
              aria-label={`Add ${formatGHS(amount)}`}
              className="pressable h-12 rounded-full bg-mint px-3 text-[0.9375rem] font-semibold text-mint-ink outline-none hover:bg-mint/70 focus-visible:ring-4 focus-visible:ring-mint-ink/20 disabled:opacity-50"
            >
              + {CEDI_CODE} {amount / 100}
            </button>
          ))}
        </div>

        <PinKeypad
          label="Amount keypad"
          disabled={pending}
          leftKey={{ key: ".", label: <span className="text-[1.75rem] text-charcoal">.</span>, ariaLabel: "Decimal point" }}
          onKey={onKey}
        />

        <div className="flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={onClear}
            disabled={pending || entry === ""}
            className="pressable rounded-full px-3 py-2 font-semibold text-stone outline-none hover:text-charcoal focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-40"
          >
            Clear amount
          </button>
          <span className="text-stone">No cash in the drawer? Open with {formatGHS(0)}.</span>
        </div>

        {error && <NoticeBanner live>{error}</NoticeBanner>}

        <PillButton pending={pending} onClick={onSubmit} arrow>
          Open shift with {formatGHS(amountMinor)}
        </PillButton>
      </section>
    </div>
  );
}
