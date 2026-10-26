"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";

import { LP_BUTTON_ACCENT } from "./button-styles";

interface Sale {
  id: number;
  label: string;
  minor: number;
}

const CATALOGUE: Omit<Sale, "id">[] = [
  { label: "Paracetamol 500mg × 2", minor: 1200 },
  { label: "Amoxicillin 500mg × 1", minor: 7800 },
  { label: "Vitamin C × 1", minor: 3850 },
  { label: "Zinc tablets × 3", minor: 4500 },
  { label: "Bandage roll × 1", minor: 900 },
];

const CURRENCY = "GHS";

export function TillDemo() {
  const [online, setOnline] = useState(true);
  const [sales, setSales] = useState<Sale[]>([
    { id: 1, ...CATALOGUE[0] },
    { id: 2, ...CATALOGUE[1] },
  ]);
  const [total, setTotal] = useState(
    CATALOGUE[0].minor + CATALOGUE[1].minor,
  );
  const [waiting, setWaiting] = useState(0);
  const [next, setNext] = useState(2);

  const ringUp = () => {
    const item = CATALOGUE[next % CATALOGUE.length];
    setSales((rows) => [{ id: next + 1, ...item }, ...rows].slice(0, 4));
    setTotal((sum) => sum + item.minor);
    setNext((n) => n + 1);
    if (!online) setWaiting((n) => n + 1);
  };
  const toggle = () => {
    if (!online) setWaiting(0);
    setOnline((v) => !v);
  };

  return (
    <div
      data-ui
      className="w-full max-w-[26rem] rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink)"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[18px] font-semibold leading-tight">Till 1 · Osu</p>
          <p className="lp-small mt-1 opacity-90">
            {online
              ? "Online · everything is synced"
              : waiting > 0
                ? `Offline · ${waiting} saved on this till`
                : "Offline · selling normally"}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={online}
          aria-label={online ? "Internet: on" : "Internet: off"}
          onClick={toggle}
          className="lp-btn relative h-9 w-16 shrink-0 cursor-pointer rounded-full transition-colors duration-200"
          style={{ background: online ? "var(--lp-green)" : "#4a4c49", boxShadow: "inset 0 0 0 1.5px #faf7f2" }}
        >
          <span
            className="absolute top-1 left-1 size-7 rounded-full bg-(--lp-ember) transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ transform: online ? "translateX(28px)" : "translateX(0)" }}
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 -translate-y-1/2 text-[13px] font-medium"
            style={online ? { left: "10px" } : { right: "10px" }}
          >
            {online ? "On" : "Off"}
          </span>
        </button>
      </div>
      <ul className="mt-5 min-h-[10.5rem] space-y-2.5 text-[18px]">
        {sales.map((sale) => (
          <li
            key={sale.id}
            className="lp-fade flex items-baseline justify-between gap-4"
          >
            <span>{sale.label}</span>
            <span className="font-medium tabular-nums">
              {formatMoney(sale.minor, CURRENCY)}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-end justify-between gap-4 rounded-[0.75rem] bg-(--lp-ember) p-4 text-(--lp-ember-ink)">
        <span className="lp-small">Total today</span>
        <span className="text-3xl font-semibold tabular-nums">
          {formatMoney(total, CURRENCY)}
        </span>
      </div>
      <Button
        type="button"
        variant="default"
        onClick={ringUp}
        className={`${LP_BUTTON_ACCENT} mt-4 h-12 w-full text-[18px]`}
      >
        Ring up a sale
      </Button>
    </div>
  );
}
