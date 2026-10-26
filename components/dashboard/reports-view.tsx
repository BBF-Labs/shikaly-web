"use client";

import { Download, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { type ColumnDef, DataTable } from "@/components/ui/data-table";
import { RangePicker } from "@/components/ui/range-picker";
import type { DateRangeValue } from "@/components/ui/date-picker";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { THomeMetrics } from "@/hooks/use-home-metrics";
import type { IAuthority, IBranch, TReportType } from "@/interface";
import { canExportReports } from "@/lib";
import { cn } from "@/lib/utils";

import { HomeInsights } from "./home-insights";
import { PillTabs } from "./pill-tabs";

export type TReportBreakdown = "branch" | "product" | "method" | "staff";

interface IBreakdownRow {
  name: string;
  orders: number;
  amountMinor: number;
  share: number;
}

const BREAKDOWNS: { value: TReportBreakdown; label: string; noun: string; unit: string }[] = [
  { value: "branch", label: "Branch", noun: "branch", unit: "Orders" },
  { value: "product", label: "Product", noun: "product", unit: "Units sold" },
  { value: "method", label: "Payment", noun: "payment method", unit: "Orders" },
  { value: "staff", label: "Staff", noun: "staff member", unit: "Orders" },
];

const REPORT_TYPES: Record<TReportBreakdown, TReportType> = {
  branch: "daily-sales",
  product: "sales-by-product",
  method: "sales-by-payment-method",
  staff: "cashier-performance",
};

const METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  mobile_money: "Mobile money",
  card: "Card",
};

export interface ReportsViewProps {
  authorities?: IAuthority[];
  metrics: THomeMetrics;
  branches?: IBranch[];
  compareBranches: boolean;
  range: DateRangeValue;
  onRangeChange: (range: DateRangeValue | undefined) => void;
  isExportingCsv?: boolean;
  isRebuilding?: boolean;
  onExportCsv?: (reportType: TReportType) => Promise<void> | void;
  onRebuildReport?: () => Promise<void> | void;
}

function shareOf(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export function ReportsView({
  authorities,
  metrics,
  branches = [],
  compareBranches,
  range,
  onRangeChange,
  isExportingCsv = false,
  isRebuilding = false,
  onExportCsv,
  onRebuildReport,
}: ReportsViewProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [breakdown, setBreakdown] = useState<TReportBreakdown>("branch");
  const active = BREAKDOWNS.find((option) => option.value === breakdown) ?? BREAKDOWNS[0];

  const rows = useMemo<IBreakdownRow[]>(() => {
    const sales = metrics.sales && !Array.isArray(metrics.sales) ? metrics.sales : null;
    if (breakdown === "method") {
      return (sales?.payment_methods ?? []).map((item) => ({
        name: METHOD_LABELS[item.payment_method] ?? item.payment_method,
        orders: item.orders_count || 0,
        amountMinor: item.sales_minor || 0,
        share: Math.round(item.share || 0),
      }));
    }
    if (breakdown === "branch") {
      return (sales?.branch_sales ?? []).map((item) => ({
        name: branches.find((branch) => branch.id === item.branch_id)?.name ?? item.branch_name ?? "Branch",
        orders: item.orders_count || 0,
        amountMinor: item.sales_minor || 0,
        share: Math.round(item.share || 0),
      }));
    }
    if (breakdown === "staff") {
      const staff = metrics.staff ?? [];
      const total = staff.reduce((sum, item) => sum + (item.total_sales_minor || 0), 0);
      return staff.map((item) => ({
        name: item.cashier_name || "Staff member",
        orders: item.sales_count || 0,
        amountMinor: item.total_sales_minor || 0,
        share: shareOf(item.total_sales_minor || 0, total),
      }));
    }
    const names = new Map((metrics.stockValuation ?? []).map((item) => [item.product_id, item.name]));
    const items = metrics.products?.items ?? [];
    const total = metrics.products?.total_sales_minor || items.reduce((sum, item) => sum + item.sales_minor, 0);
    return items.map((item) => ({
      name: names.get(item.product_id) ?? "Product",
      orders: Number(item.quantity) || 0,
      amountMinor: item.sales_minor,
      share: shareOf(item.sales_minor, total),
    }));
  }, [breakdown, metrics.sales, metrics.staff, metrics.products, metrics.stockValuation, branches]);

  const columns: ColumnDef<IBreakdownRow>[] = useMemo(
    () => [
      {
        id: "name",
        header: capitalise(active.noun),
        accessorKey: "name",
        sortable: true,
        className: "px-5 py-3.5 font-semibold",
        headerClassName: "px-5 py-3 font-semibold text-(--lp-muted)",
      },
      {
        id: "orders",
        header: active.unit,
        accessorKey: "orders",
        sortable: true,
        className: "px-5 py-3.5 text-right tabular-nums text-(--lp-muted)",
        headerClassName: "px-5 py-3 text-right font-semibold text-(--lp-muted)",
        cell: ({ row }) => <div className="text-right tabular-nums">{row.orders.toLocaleString()}</div>,
      },
      {
        id: "amountMinor",
        header: "Revenue",
        accessorKey: "amountMinor",
        sortable: true,
        className: "px-5 py-3.5 text-right font-semibold",
        headerClassName: "px-5 py-3 text-right font-semibold text-(--lp-muted)",
        cell: ({ row }) => <div className="text-right font-semibold tabular-nums">{formatPrice(row.amountMinor)}</div>,
      },
      {
        id: "share",
        header: "Share",
        accessorKey: "share",
        sortable: true,
        className: "px-5 py-3.5 text-right",
        headerClassName: "px-5 py-3 text-right font-semibold text-(--lp-muted)",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
            <span className="h-1.5 w-16 overflow-hidden rounded-full bg-(--lp-bg)">
              <span className="block h-full rounded-full bg-(--lp-ember)" style={{ width: `${Math.min(100, row.share)}%` }} />
            </span>
            <span className="w-9 text-sm tabular-nums text-(--lp-muted)">{row.share}%</span>
          </div>
        ),
      },
    ],
    [active.noun, active.unit, formatPrice],
  );

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.035em]">Reports</h1>
          <p className="text-[0.9375rem] text-(--lp-muted)">How sales went, who sold what, and where the money came from.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onRebuildReport && (
            <Button type="button" variant="outline" size="sm" disabled={isRebuilding} onClick={() => onRebuildReport()} className="rounded-full">
              <RefreshCw className={cn("size-3.5", isRebuilding && "animate-spin")} aria-hidden="true" />
              {isRebuilding ? "Refreshing" : "Refresh figures"}
            </Button>
          )}
          {onExportCsv && canExportReports(authorities) && (
            <Button type="button" variant="dark" size="sm" disabled={isExportingCsv} onClick={() => onExportCsv(REPORT_TYPES[breakdown])} className="rounded-full">
              <Download className="size-3.5" aria-hidden="true" />
              {isExportingCsv ? "Exporting" : "Export CSV"}
            </Button>
          )}
        </div>
      </header>

      <RangePicker value={range} onChange={onRangeChange} />

      <HomeInsights authorities={authorities} metrics={metrics} compareBranches={compareBranches} />

      <section aria-label="Breakdown" className="flex flex-col gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Every {active.noun}, in full</h2>
            <p className="text-sm text-(--lp-muted)">Sort any column. Export gives you the same figures as a spreadsheet.</p>
          </div>
          <PillTabs<TReportBreakdown>
            label="Break down by"
            className="bg-(--lp-bg)"
            value={breakdown}
            onChange={setBreakdown}
            options={BREAKDOWNS.map((option) => ({ value: option.value, label: option.label }))}
          />
        </div>
        <DataTable
          columns={columns}
          data={rows}
          pageSize={10}
          pageSizeOptions={[10, 25, 50]}
          emptyTitle="Nothing to show"
          emptyDescription="There are no sales for this period and grouping."
        />
      </section>
    </div>
  );
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
