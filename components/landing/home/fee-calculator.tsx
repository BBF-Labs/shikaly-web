"use client";

import { useState } from "react";

import { usePublicPricingQuery } from "@/hooks/use-subscriptions";
import { formatPercent } from "@/lib";
import { formatMoney } from "@/lib/money";

const MIN_TURNOVER = 1000;
const MAX_TURNOVER = 200000;
const STEP = 500;

export function FeeCalculator() {
  const [turnover, setTurnover] = useState(25000);
  const feeBp = usePublicPricingQuery().data?.fees?.total_bp;
  const known = typeof feeBp === "number" && Number.isFinite(feeBp);
  const fee = known ? Math.round((turnover * feeBp) / 10000) : 0;
  const toMinor = (cedis: number) => cedis * 100;

  return (
    <section className="lp-chapter grid gap-2 bg-(--lp-ember) p-2 text-(--lp-ember-ink) lg:min-h-[80svh] lg:grid-cols-12">
      <div className="flex min-w-0 flex-col justify-between gap-10 p-5 lg:col-span-7 lg:p-10">
        <h2
          data-reveal="0"
          className="lp-head text-[clamp(2.25rem,4.4vw,4.5rem)]"
        >
          Keep more of every cedi
        </h2>
        <div data-reveal="1">
          <label htmlFor="fee-turnover" className="text-[18px] font-medium">
            Sales you take by card and MoMo each month
          </label>
          <p className="lp-display mt-3 text-[clamp(2.25rem,5.4vw,5.5rem)] tabular-nums">
            {formatMoney(toMinor(turnover), "GHS")}
          </p>
          <input
            id="fee-turnover"
            type="range"
            min={MIN_TURNOVER}
            max={MAX_TURNOVER}
            step={STEP}
            value={turnover}
            onChange={(e) => setTurnover(Number(e.target.value))}
            className="mt-6 h-11 w-full cursor-pointer accent-(--lp-black)"
          />
        </div>
      </div>
      <div className="grid min-w-0 gap-2 lg:col-span-5">
        <div
          data-reveal="2"
          className="flex min-w-0 flex-col justify-between gap-6 overflow-hidden rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:p-8"
        >
          <p className="text-[18px]">
            {known
              ? `Platform fee at ${formatPercent(feeBp / 100)}`
              : "Platform fee on card and MoMo sales"}
          </p>
          <p className="lp-display text-[clamp(1.75rem,3.2vw,3.25rem)] tabular-nums [overflow-wrap:anywhere]">
            {known ? formatMoney(toMinor(fee), "GHS") : "See pricing"}
          </p>
        </div>
        <div
          data-reveal="3"
          className="flex min-w-0 flex-col justify-between gap-6 overflow-hidden rounded-[1.25rem] bg-(--lp-green) p-6 text-(--lp-green-ink) lg:p-8"
        >
          <p className="text-[18px]">Paid to your own account</p>
          <p className="text-[18px] opacity-80">By default the fee comes out of your payout. Turn on &ldquo;Customers pay the platform fee&rdquo; and it is added to the customer&rsquo;s total instead.</p>
          <p className="lp-display text-[clamp(1.75rem,3.2vw,3.25rem)] tabular-nums [overflow-wrap:anywhere]">
            {formatMoney(toMinor(turnover - fee), "GHS")}
          </p>
        </div>
      </div>
    </section>
  );
}
