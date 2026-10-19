"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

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
  const totalMinor = methods.reduce((acc, m) => acc + m.amountMinor, 0);

  return (
    <section
      aria-labelledby="payment-methods-title"
      className={cn(
        "flex flex-col rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]",
        className,
      )}
    >
      <h3 id="payment-methods-title" className="font-display text-lg font-bold text-charcoal mb-4">
        {title}
      </h3>

      {totalMinor === 0 ? (
        <div className="flex h-40 w-full flex-col items-center justify-center rounded-xl border border-dashed border-stone/20 bg-sand/30 p-4 text-center mb-3">
          <p className="text-xs text-stone">No payments recorded yet</p>
        </div>
      ) : (
        <div className="h-40 w-full mb-3">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                formatter={(val) => [formatPrice(Number(val) || 0), "Total"]}
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "12px",
                  border: "1.5px solid #10251b",
                  boxShadow: "3px 3px 0 #10251b",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              />
              <Pie
                data={methods}
                dataKey="amountMinor"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={68}
                strokeWidth={0}
                paddingAngle={2}
              >
                {methods.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-stone/15 pt-3 text-sm">
        {methods.map((method) => {
          const percentage = totalMinor > 0 ? Math.round((method.amountMinor / totalMinor) * 100) : 0;
          return (
            <div key={method.name} className="flex items-center gap-2">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: method.color }}
                aria-hidden="true"
              />
              <span className="font-medium text-charcoal">{method.name}</span>
              <span className="ml-auto font-semibold text-charcoal tabular-nums">
                {formatPrice(method.amountMinor)}
              </span>
              <span className="w-10 text-right text-xs font-medium text-stone tabular-nums">
                {percentage}%
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
