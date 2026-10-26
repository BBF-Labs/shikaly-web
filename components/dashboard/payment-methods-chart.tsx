"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

const SLICES = ["var(--lp-ember)", "var(--lp-green)", "var(--lp-ink)", "var(--lp-mint)"]

export interface IPaymentMethodBreakdown {
  name: string;
  amountMinor: number;
  color: string;
}

export interface PaymentMethodsChartProps {
  methods: IPaymentMethodBreakdown[];
  title?: string;
  className?: string;
}

export function PaymentMethodsChart({
  methods,
  title = "Payment methods",
  className,
}: PaymentMethodsChartProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [active, setActive] = useState<number | null>(null);
  const totalMinor = methods.reduce((acc, m) => acc + m.amountMinor, 0);

  return (
    <section
      aria-labelledby="payment-methods-title"
      className={cn(
        "flex flex-col rounded-[1.25rem] bg-(--lp-black) p-5 text-(--lp-black-ink) sm:p-6",
        className,
      )}
    >
      <h3 id="payment-methods-title" className="mb-4 text-base font-medium opacity-80">
        {title}
      </h3>

      {totalMinor === 0 ? (
        <div className="flex h-40 w-full flex-col items-center justify-center rounded-[1rem] bg-(--lp-bg) p-4 text-center mb-3">
          <p className="text-base text-(--lp-muted)">No payments recorded yet</p>
        </div>
      ) : (
        <div className="h-40 w-full mb-3">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                isAnimationActive={false}
                content={({ active: on, payload }) => {
                  const item = payload?.[0];
                  if (!on || !item) return null;
                  const amount = Number(item.value) || 0;
                  const pct = totalMinor > 0 ? Math.round((amount / totalMinor) * 100) : 0;
                  return (
                    <div className="rounded-[1rem] bg-(--lp-ink) px-3.5 py-2.5 text-sm text-(--lp-bg)">
                      <p className="font-semibold">{String(item.name)}</p>
                      <p className="tabular-nums">
                        {formatPrice(amount)} · {pct}% of payments
                      </p>
                    </div>
                  );
                }}
              />
              <Pie
                data={methods}
                dataKey="amountMinor"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={76}
                strokeWidth={0}
                paddingAngle={3}
                onMouseEnter={(_, index) => setActive(index)}
                onMouseLeave={() => setActive(null)}
                cornerRadius={8}
              >
                {methods.map((entry, index) => (
                  <Cell key={entry.name} fill={SLICES[index % SLICES.length]} opacity={active === null || active === index ? 1 : 0.35} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex flex-col gap-2.5 pt-2 text-sm">
        {methods.map((method) => {
          const percentage = totalMinor > 0 ? Math.round((method.amountMinor / totalMinor) * 100) : 0;
          return (
            <div
              key={method.name}
              className={cn("flex items-center gap-2 transition-opacity", active !== null && active !== methods.indexOf(method) && "opacity-50")}
              onMouseEnter={() => setActive(methods.indexOf(method))}
              onMouseLeave={() => setActive(null)}
            >
              <span
                className="size-3 rounded-full shrink-0"
                style={{ backgroundColor: SLICES[methods.indexOf(method) % SLICES.length] }}
                aria-hidden="true"
              />
              <span className="font-medium">{method.name}</span>
              <span className="ml-auto font-semibold tabular-nums">
                {formatPrice(method.amountMinor)}
              </span>
              <span className="w-11 text-right text-sm opacity-70 tabular-nums">
                {percentage}%
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
