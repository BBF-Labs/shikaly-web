"use client";

import { Banknote, Clock3, MapPin, MonitorSmartphone, UserRound } from "lucide-react";
import { useEffect } from "react";

import { Eyebrow, NoticeBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { formatMoneyAmount } from "@/lib";
import { cn } from "@/lib/utils";

import { PinKeypad } from "./pin-keypad";

/** The quick-add chips, in whole units of the business currency. */
const QUICK_AMOUNTS_MAJOR = [50, 100, 200, 500] as const;

export interface ShiftFloatFormProps {
  cashierName: string;
  branchName: string;
  terminalName: string;
  /** "14 Oct 2026" and "08:02", already formatted. */
  dateLabel: string;
  timeLabel: string;
  /** The typed amount in the business currency, as keyed ("150.5"). */
  entry: string;
  /** The same amount in minor units. */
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
    <div className="flex items-center gap-2.5">
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--lp-ink)-raised [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] sm:text-xs font-semibold tracking-wide text-(--lp-ink)-muted uppercase">{label}</dt>
        <dd className="truncate text-xs sm:text-sm font-semibold">{value}</dd>
      </div>
    </div>
  );
}

/** The amount as it's being keyed: "150.5" shows as "150.50" while the cashier is still typing. */
function displayAmount(entry: string, amountMinor: number, currency: string | null, exponent: number): string {
  if (entry === "") return formatMoneyAmount(0, currency, exponent);
  if (entry.includes(".")) {
    const [whole, decimals = ""] = entry.split(".");
    const wholeText = formatMoneyAmount(Number(whole || "0") * 10 ** exponent, currency, exponent).split(".")[0];
    return `${wholeText}.${decimals.padEnd(exponent, "0")}`;
  }
  return formatMoneyAmount(amountMinor, currency, exponent);
}

/**
 * C2: the cashier counts the cash already in the drawer and keys it in, with a big keypad and
 * quick-add chips, then opens the shift.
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
  const { currency, exponent, format } = useBusinessCurrency();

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
    <div className="mx-auto my-auto grid w-full max-w-5xl gap-4 px-4 py-2 sm:px-6 sm:py-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-6">
      <section aria-labelledby="float-title" className="flex flex-col justify-between gap-5 rounded-[1.25rem] bg-(--lp-ink) p-5 sm:p-6 lg:p-7 text-white">
        <div className="flex flex-col gap-2.5">
          <Eyebrow className="text-ember-soft">Start of shift</Eyebrow>
          <h1 id="float-title" className="font-display text-2xl sm:text-[1.75rem] lg:text-3xl leading-tight font-semibold tracking-tight">
            Count your opening float
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-white/80">
            Count the cash already in the drawer before your first sale. It&apos;s what your cash-up starts
            from at the end of the shift.
          </p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <FactRow icon={<UserRound />} label="Cashier" value={cashierName} />
          <FactRow icon={<MapPin />} label="Branch" value={branchName} />
          <FactRow icon={<MonitorSmartphone />} label="Terminal" value={terminalName} />
          <FactRow icon={<Clock3 />} label="Opening at" value={`${timeLabel} · ${dateLabel}`} />
        </dl>
      </section>

      <section aria-label="Opening float" className="flex flex-col gap-3.5 rounded-[1.25rem] bg-card p-5 sm:p-6 shadow-md">
        <div className="flex flex-col gap-1 rounded-[1rem] bg-(--lp-surface) px-5 py-3 sm:py-3.5">
          <p id="float-amount-label" className="flex items-center gap-2 text-sm font-semibold text-(--lp-muted)">
            <Banknote className="size-4" aria-hidden="true" />
            Cash in drawer
          </p>
          <output
            aria-labelledby="float-amount-label"
            aria-live="polite"
            className="flex items-baseline gap-2 font-display font-semibold tracking-tight tabular-nums"
          >
            <span className="text-lg text-(--lp-muted)">{currency ?? ""}</span>
            <span className={cn("block min-w-0 max-w-full truncate text-3xl sm:text-4xl leading-none font-semibold", entry === "" && "text-(--lp-ink)/30")}>
              {displayAmount(entry, amountMinor, currency, exponent)}
            </span>
          </output>
        </div>

        <div className="grid grid-cols-4 gap-1.5 sm:gap-2" role="group" aria-label="Add an amount">
          {QUICK_AMOUNTS_MAJOR.map((major) => {
            const amount = major * 10 ** exponent;
            const fullLabel = format(amount).replace(/\.00$/, "");
            return (
              <Button
                key={major}
                type="button"
                variant="soft"
                disabled={pending}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onAdd(amount)}
                aria-label={`Add ${format(amount)}`}
                className="h-10 sm:h-12 rounded-[1rem] px-1 sm:px-2 text-xs sm:text-sm font-semibold border border-mint-ink/20  whitespace-nowrap overflow-hidden"
              >
                <span className="sm:hidden">+{major}</span>
                <span className="hidden sm:inline">+ {fullLabel}</span>
              </Button>
            );
          })}
        </div>

        <PinKeypad
          compact
          label="Amount keypad"
          disabled={pending}
          leftKey={{ key: ".", label: <span className="text-xl font-semibold text-(--lp-ink)">.</span>, ariaLabel: "Decimal point" }}
          onKey={onKey}
        />

        <div className="flex items-center justify-between gap-3 text-sm">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={pending || entry === ""}
            className="h-auto px-2.5 py-1 text-sm font-semibold text-(--lp-muted) hover:bg-(--lp-surface) hover:text-(--lp-ink) disabled:opacity-40"
          >
            Clear amount
          </Button>
          <span className="text-xs sm:text-sm text-(--lp-muted)">No cash in drawer? Open with {format(0)}.</span>
        </div>

        {error && <NoticeBanner live>{error}</NoticeBanner>}

        <Button
          variant="accent"
          size="lg"
          className="h-13 sm:h-14 w-full rounded-[1rem] text-sm sm:text-base font-semibold"
          pending={pending}
          onClick={onSubmit}
          arrow
        >
          Open shift with {format(amountMinor)}
        </Button>
      </section>
    </div>
  );
}
