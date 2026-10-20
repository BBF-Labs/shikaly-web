import type { IDailySalesReportItem, IDailySalesReportResponse } from "@/interface";

export interface IDailySalesTotals {
  salesMinor: number;
  orders: number;
  cashMinor: number;
  momoMinor: number;
}

export const EMPTY_DAILY_SALES_TOTALS: IDailySalesTotals = { salesMinor: 0, orders: 0, cashMinor: 0, momoMinor: 0 };

function itemSales(item: IDailySalesReportItem): number {
  return item.total_minor ?? item.gross_sales_minor ?? 0;
}

function itemOrders(item: IDailySalesReportItem): number {
  return item.orders ?? item.sales_count ?? 0;
}

export function summarizeDailySales(
  response: IDailySalesReportResponse | IDailySalesReportItem[] | undefined,
): IDailySalesTotals {
  if (!response) return EMPTY_DAILY_SALES_TOTALS;
  const items = Array.isArray(response) ? response : (response.data ?? []);
  if (!Array.isArray(response) && typeof response.total_sales_minor === "number") {
    return {
      salesMinor: response.total_sales_minor,
      orders: response.total_orders ?? 0,
      cashMinor: response.cash_minor ?? 0,
      momoMinor: response.momo_minor ?? 0,
    };
  }
  return items.reduce<IDailySalesTotals>(
    (totals, item) => ({
      salesMinor: totals.salesMinor + itemSales(item),
      orders: totals.orders + itemOrders(item),
      cashMinor: totals.cashMinor + (item.cash_minor ?? 0),
      momoMinor: totals.momoMinor + (item.momo_minor ?? 0),
    }),
    EMPTY_DAILY_SALES_TOTALS,
  );
}
