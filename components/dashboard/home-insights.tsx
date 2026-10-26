"use client";

import { addDays, differenceInCalendarDays, format as formatDate, parseISO } from "date-fns";
import { useMemo, useState } from "react";

import {
  ChartCard,
  ColumnChart,
  Heatmap,
  RankedBars,
  StatTile,
  TrendChart,
  Waterfall,
  compactNumber,
  percentChange,
  SERIES_COLORS,
  type RankedBarRow,
  type TrendSeries,
} from "@/components/charts";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useFeedbackReportQuery } from "@/hooks/use-feedback";
import {
  useCashierPerformanceReportQuery,
  useDailySalesReportQuery,
  useSalesByHourQuery,
  useSalesByProductQuery,
  useStockValuationReportQuery,
} from "@/hooks/use-reports";
import type { IAuthority, IDailySalesReportItem, IDailySalesReportResponse, IReportFilterParams } from "@/interface";
import { canViewSalesReports, minorToMajor, ROUTES, SCOPE_ALL_VALUE } from "@/lib";

import { PillTabs } from "./pill-tabs";

const DAY_FORMAT = "yyyy-MM-dd";
const MAX_WINDOW_DAYS = 62;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TOP_PRODUCTS = 5;

type TMetric = "revenue" | "orders" | "basket";

export interface HomeInsightsProps {
  authorities?: IAuthority[];
  branchId: string;
  range: { from?: string; to?: string };
  /** More than one branch is visible, so comparing them means something. */
  compareBranches: boolean;
}

function rowsOf(response: IDailySalesReportResponse | IDailySalesReportItem[] | undefined): IDailySalesReportItem[] {
  if (!response) return [];
  return Array.isArray(response) ? response : (response.data ?? []);
}

function totalsOf(response: IDailySalesReportResponse | IDailySalesReportItem[] | undefined) {
  if (!response || Array.isArray(response)) {
    const rows = rowsOf(response);
    const sales = rows.reduce((sum, row) => sum + (row.total_minor ?? row.net_sales_minor ?? 0), 0);
    const orders = rows.reduce((sum, row) => sum + (row.orders ?? row.sales_count ?? 0), 0);
    return { sales, orders, basket: orders > 0 ? Math.round(sales / orders) : 0 };
  }
  return { sales: response.total_sales_minor ?? 0, orders: response.total_orders ?? 0, basket: response.avg_basket_minor ?? 0 };
}

function perDay(rows: IDailySalesReportItem[]): Map<string, { sales: number; orders: number; cash: number; momo: number; card: number }> {
  const map = new Map<string, { sales: number; orders: number; cash: number; momo: number; card: number }>();
  for (const row of rows) {
    const day = String(row.date ?? row.day ?? "").slice(0, 10);
    const current = map.get(day) ?? { sales: 0, orders: 0, cash: 0, momo: 0, card: 0 };
    current.sales += row.total_minor ?? row.net_sales_minor ?? 0;
    current.orders += row.orders ?? row.sales_count ?? 0;
    current.cash += row.cash_minor ?? 0;
    current.momo += row.momo_minor ?? 0;
    current.card += row.card_minor ?? 0;
    map.set(day, current);
  }
  return map;
}

const customRange = (from: string, to: string, branchId: string): IReportFilterParams => ({
  range_preset: "custom",
  start_date: from,
  end_date: to,
  ...(branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {}),
});

export function HomeInsights({ authorities, branchId, range, compareBranches }: HomeInsightsProps) {
  const { format: formatPrice, exponent, currency } = useBusinessCurrency();
  const [metric, setMetric] = useState<TMetric>("revenue");
  const allowed = canViewSalesReports(authorities);

  const dates = useMemo(() => {
    const to = range.to ? parseISO(range.to) : new Date();
    const from = range.from ? parseISO(range.from) : to;
    const days = Math.max(1, differenceInCalendarDays(to, from) + 1);
    const windowDays = Math.min(MAX_WINDOW_DAYS, Math.max(days, 7));
    const windowFrom = addDays(to, -(windowDays - 1));
    const previousTo = addDays(from, -1);
    const previousFrom = addDays(previousTo, -(days - 1));
    const windowPreviousTo = addDays(windowFrom, -1);
    const windowPreviousFrom = addDays(windowPreviousTo, -(windowDays - 1));
    const f = (date: Date) => formatDate(date, DAY_FORMAT);
    return {
      days,
      windowDays,
      from: f(from),
      to: f(to),
      previousFrom: f(previousFrom),
      previousTo: f(previousTo),
      windowFrom: f(windowFrom),
      windowPreviousFrom: f(windowPreviousFrom),
      windowPreviousTo: f(windowPreviousTo),
    };
  }, [range.from, range.to]);

  const now = useDailySalesReportQuery(customRange(dates.from, dates.to, branchId));
  const before = useDailySalesReportQuery(customRange(dates.previousFrom, dates.previousTo, branchId));
  const windowNow = useDailySalesReportQuery(customRange(dates.windowFrom, dates.to, branchId));
  const windowBefore = useDailySalesReportQuery(customRange(dates.windowPreviousFrom, dates.windowPreviousTo, branchId));
  const rangeParams = customRange(dates.from, dates.to, branchId);
  const byProduct = useSalesByProductQuery(rangeParams, allowed);
  const valuation = useStockValuationReportQuery(branchId && branchId !== SCOPE_ALL_VALUE ? branchId : undefined);
  const staff = useCashierPerformanceReportQuery(rangeParams);
  const byHour = useSalesByHourQuery(rangeParams, allowed);
  const feedback = useFeedbackReportQuery({ from: dates.from, to: dates.to, ...(branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {}) });

  const money = useMemo(() => {
    const symbol = new Intl.NumberFormat("en", { style: "currency", currency: currency ?? "GHS", currencyDisplay: "narrowSymbol" })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value;
    return (minor: number) => `${symbol ?? ""}${compactNumber(minorToMajor(minor, exponent))}`;
  }, [currency, exponent]);

  const series = useMemo(() => {
    const current = perDay(rowsOf(windowNow.data));
    const previous = perDay(rowsOf(windowBefore.data));
    const labels: string[] = [];
    const titles: string[] = [];
    const nowValues: number[] = [];
    const prevValues: number[] = [];
    const days: { cash: number; momo: number; card: number }[] = [];
    const value = (entry: { sales: number; orders: number } | undefined): number =>
      !entry ? 0 : metric === "revenue" ? entry.sales : metric === "orders" ? entry.orders : entry.orders > 0 ? Math.round(entry.sales / entry.orders) : 0;
    for (let index = 0; index < dates.windowDays; index += 1) {
      const day = addDays(parseISO(dates.windowFrom), index);
      const previousDay = addDays(parseISO(dates.windowPreviousFrom), index);
      labels.push(dates.windowDays <= 8 ? formatDate(day, "EEE") : formatDate(day, "d MMM"));
      titles.push(formatDate(day, "EEEE d MMMM"));
      const entry = current.get(formatDate(day, DAY_FORMAT));
      nowValues.push(value(entry));
      prevValues.push(value(previous.get(formatDate(previousDay, DAY_FORMAT))));
      days.push({ cash: entry?.cash ?? 0, momo: entry?.momo ?? 0, card: entry?.card ?? 0 });
    }
    return { labels, titles, nowValues, prevValues, days };
  }, [windowNow.data, windowBefore.data, dates, metric]);

  const sparks = useMemo(() => {
    const current = perDay(rowsOf(windowNow.data));
    const out = { revenue: [] as number[], orders: [] as number[], basket: [] as number[] };
    for (let index = 0; index < dates.windowDays; index += 1) {
      const entry = current.get(formatDate(addDays(parseISO(dates.windowFrom), index), DAY_FORMAT));
      out.revenue.push(entry?.sales ?? 0);
      out.orders.push(entry?.orders ?? 0);
      out.basket.push(entry && entry.orders > 0 ? Math.round(entry.sales / entry.orders) : 0);
    }
    return out;
  }, [windowNow.data, dates]);

  if (!allowed) return null;

  const current = totalsOf(now.data);
  const previous = totalsOf(before.data);
  const against = dates.days === 1 ? "yesterday" : `the previous ${dates.days} days`;
  const periodLabel = dates.days === 1 ? "today" : `${dates.days} days`;
  const formatMetric = (value: number) => (metric === "orders" ? value.toLocaleString() : formatPrice(value));
  const axisMetric = (value: number) => (metric === "orders" ? compactNumber(value) : money(value));

  const trendSeries: TrendSeries[] = [
    { id: "now", label: dates.days === 1 ? "Last 7 days" : "This period", color: SERIES_COLORS[0], values: series.nowValues },
    { id: "before", label: "Before", color: "var(--lp-muted)", values: series.prevValues, dashed: true },
  ];

  const rowsNow = rowsOf(now.data);
  const gross = rowsNow.reduce((sum, row) => sum + (row.gross_sales_minor ?? 0), 0);
  const discounts = rowsNow.reduce((sum, row) => sum + (row.discount_minor ?? 0), 0);
  const tax = rowsNow.reduce((sum, row) => sum + (row.tax_minor ?? 0), 0);
  const net = rowsNow.reduce((sum, row) => sum + (row.net_sales_minor ?? 0), 0);

  const mixTotals = series.days.reduce((acc, day) => ({ cash: acc.cash + day.cash, momo: acc.momo + day.momo, card: acc.card + day.card }), { cash: 0, momo: 0, card: 0 });
  const mixSum = mixTotals.cash + mixTotals.momo + mixTotals.card;
  const leadingMethod = (["cash", "momo", "card"] as const).reduce((top, key) => (mixTotals[key] > mixTotals[top] ? key : top), "cash");
  const METHOD_LABEL = { cash: "Cash", momo: "Mobile money", card: "Card" } as const;

  const names = new Map((valuation.data ?? []).map((item) => [item.product_id, item.name]));
  const productRows: RankedBarRow[] = (() => {
    const items = [...(byProduct.data?.items ?? [])].sort((a, b) => b.sales_minor - a.sales_minor);
    const total = byProduct.data?.total_sales_minor || items.reduce((sum, item) => sum + item.sales_minor, 0) || 1;
    const top: RankedBarRow[] = items.slice(0, TOP_PRODUCTS).map((item) => ({
      id: item.product_id,
      label: names.get(item.product_id) ?? "Product",
      value: item.sales_minor,
      share: (item.sales_minor / total) * 100,
      detail: `${Number(item.quantity).toLocaleString()} sold`,
    }));
    const rest = items.slice(TOP_PRODUCTS);
    if (rest.length > 0) {
      const restValue = rest.reduce((sum, item) => sum + item.sales_minor, 0);
      top.push({ id: "other", label: `${rest.length} other products`, value: restValue, share: (restValue / total) * 100, detail: "", other: true });
    }
    return top;
  })();

  const staffRows: RankedBarRow[] = [...(staff.data ?? [])]
    .sort((a, b) => b.total_sales_minor - a.total_sales_minor)
    .slice(0, 6)
    .map((person) => {
      const refundRate = person.sales_count > 0 ? Math.round((person.refunds_count / person.sales_count) * 100) : 0;
      return {
        id: person.cashier_user_id,
        label: person.cashier_name || "Staff member",
        value: person.total_sales_minor,
        detail: `${person.sales_count} ${person.sales_count === 1 ? "order" : "orders"}${person.refunds_count > 0 ? ` · ${refundRate}% refunded` : ""}`,
      };
    });

  const branchRows: RankedBarRow[] =
    !Array.isArray(now.data) && now.data?.branch_sales
      ? [...now.data.branch_sales]
          .sort((a, b) => b.sales_minor - a.sales_minor)
          .map((branch) => ({ id: branch.branch_id, label: branch.branch_name ?? "Branch", value: branch.sales_minor, share: branch.share, detail: `${branch.orders_count} ${branch.orders_count === 1 ? "order" : "orders"}` }))
      : [];

  const hourItems = byHour.data?.items ?? [];
  const heat = (() => {
    if (hourItems.length === 0) return null;
    const hours = hourItems.map((item) => item.hour);
    let first = Math.max(0, Math.min(...hours) - 1);
    let last = Math.min(23, Math.max(...hours) + 1);
    while (last - first < 11) {
      if (first > 0) first -= 1;
      if (last - first < 11 && last < 23) last += 1;
      if (first === 0 && last === 23) break;
    }
    const cols = Array.from({ length: last - first + 1 }, (_, index) => first + index);
    const values = WEEKDAYS.map((_, row) => cols.map((hour) => hourItems.filter((item) => item.weekday === row + 1 && item.hour === hour).reduce((sum, item) => sum + item.sales_minor, 0)));
    return { cols, values, labels: cols.map((hour) => `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? "a" : "p"}`) };
  })();
  const busiest = heat
    ? heat.values.flatMap((row, r) => row.map((value, c) => ({ value, r, c }))).reduce((top, cell) => (cell.value > top.value ? cell : top), { value: 0, r: 0, c: 0 })
    : null;

  const rating = feedback.data?.overall;
  const trendHeadline = (
    <p className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none font-semibold tracking-[-0.03em] tabular-nums">{formatMetric(series.nowValues.reduce((sum, value) => (metric === "basket" ? value : sum + value), 0) / (metric === "basket" ? Math.max(1, series.nowValues.filter((value) => value > 0).length) : 1))}</p>
  );

  return (
    <div className="flex flex-col gap-2">
      <section aria-label="Key numbers" className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile tone="ember" title={`Revenue, ${periodLabel}`} value={formatPrice(current.sales)} change={percentChange(current.sales, previous.sales)} against={against} trend={sparks.revenue} />
        <StatTile tone="green" title="Orders" value={current.orders.toLocaleString()} change={percentChange(current.orders, previous.orders)} against={against} trend={sparks.orders} />
        <StatTile tone="mint" title="Average basket" value={formatPrice(current.basket)} change={percentChange(current.basket, previous.basket)} against={against} trend={sparks.basket} />
        <StatTile
          tone="sand"
          title="Customer rating"
          value={rating?.average ? rating.average.toFixed(1) : "—"}
          note={rating && rating.count > 0 ? `${rating.count} ${rating.count === 1 ? "rating" : "ratings"}` : "No ratings in this period"}
          href={ROUTES.FEEDBACK}
        />
      </section>

      <div className="grid grid-cols-1 gap-2 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title={metric === "revenue" ? "Sales over time" : metric === "orders" ? "Orders over time" : "Average basket over time"}
          headline={trendHeadline}
          subtitle={`${dates.windowDays} days ending ${formatDate(parseISO(dates.to), "d MMM")}, with the ${dates.windowDays} days before it dashed`}
          legend={trendSeries.map((item) => ({ label: item.label, color: item.color, dashed: item.dashed }))}
          actions={
            <PillTabs<TMetric>
              label="Chart measure"
              value={metric}
              onChange={setMetric}
              options={[
                { value: "revenue", label: "Revenue" },
                { value: "orders", label: "Orders" },
                { value: "basket", label: "Basket" },
              ]}
            />
          }
          table={{
            columns: ["Day", "This period", "Before"],
            rows: series.labels.map((label, index) => [series.titles[index], formatMetric(series.nowValues[index]), formatMetric(series.prevValues[index])]),
          }}
        >
          <TrendChart labels={series.labels} titles={series.titles} series={trendSeries} format={formatMetric} axisFormat={axisMetric} ariaLabel="Sales over time with the previous period" />
        </ChartCard>

        <ChartCard
          title="How customers paid"
          headline={
            <p className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none font-semibold tracking-[-0.03em]">
              {mixSum > 0 ? `${Math.round((mixTotals[leadingMethod] / mixSum) * 100)}% ${METHOD_LABEL[leadingMethod].toLowerCase()}` : "No payments yet"}
            </p>
          }
          legend={[
            { label: "Cash", color: SERIES_COLORS[0] },
            { label: "Mobile money", color: SERIES_COLORS[1] },
            { label: "Card", color: SERIES_COLORS[2] },
          ]}
          table={{
            columns: ["Day", "Cash", "Mobile money", "Card"],
            rows: series.labels.map((_, index) => [series.titles[index], formatPrice(series.days[index].cash), formatPrice(series.days[index].momo), formatPrice(series.days[index].card)]),
          }}
        >
          <ColumnChart
            labels={series.labels}
            titles={series.titles}
            segments={[
              { id: "cash", label: "Cash", color: SERIES_COLORS[0], values: series.days.map((day) => day.cash) },
              { id: "momo", label: "Mobile money", color: SERIES_COLORS[1], values: series.days.map((day) => day.momo) },
              { id: "card", label: "Card", color: SERIES_COLORS[2], values: series.days.map((day) => day.card) },
            ]}
            format={formatPrice}
            axisFormat={money}
            ariaLabel="Payments by method per day"
          />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
        <ChartCard
          title="Best sellers"
          subtitle={periodLabel === "today" ? "By revenue today" : `By revenue, last ${periodLabel}`}
          table={{ columns: ["Product", "Revenue", "Share"], rows: productRows.map((row) => [row.label, formatPrice(row.value), `${Math.round(row.share ?? 0)}%`]) }}
        >
          <RankedBars rows={productRows} format={formatPrice} emptyLabel="No products sold in this period" />
        </ChartCard>

        <ChartCard
          title="Who sold what"
          subtitle="Revenue per person"
          table={{ columns: ["Person", "Revenue", "Orders"], rows: staffRows.map((row) => [row.label, formatPrice(row.value), row.detail ?? ""]) }}
        >
          <RankedBars rows={staffRows} format={formatPrice} emptyLabel="No sales by staff in this period" />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
        <ChartCard title="From gross to net" subtitle="What was sold, what came off, what you keep">
          <Waterfall
            format={formatPrice}
            steps={[
              { label: "Gross sales", value: gross, kind: "total" },
              { label: "Discounts", value: discounts, kind: "minus" },
              { label: "Tax", value: tax, kind: "minus" },
              { label: "Net sales", value: net, kind: "total" },
            ]}
          />
        </ChartCard>

        {compareBranches && (
          <ChartCard
            title="Branches"
            subtitle="Revenue per branch"
            table={{ columns: ["Branch", "Revenue", "Share"], rows: branchRows.map((row) => [row.label, formatPrice(row.value), `${Math.round(row.share ?? 0)}%`]) }}
          >
            <RankedBars rows={branchRows} format={formatPrice} emptyLabel="No branch sales in this period" />
          </ChartCard>
        )}
      </div>

      {heat && (
        <ChartCard
          title="Busiest hours"
          subtitle={busiest && busiest.value > 0 ? `Peak: ${WEEKDAYS[busiest.r]} around ${heat.labels[busiest.c]}` : undefined}
        >
          <Heatmap
            rowLabels={WEEKDAYS}
            colLabels={heat.labels}
            values={heat.values}
            format={formatPrice}
            describe={(row, col) => `${WEEKDAYS[row]} ${heat.labels[col]}`}
            ariaLabel="Sales by weekday and hour"
          />
        </ChartCard>
      )}
    </div>
  );
}
