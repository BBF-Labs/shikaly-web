import type {
  IApiEnvelope,
  ICashierPerformanceItem,
  IDailySalesReportItem,
  IReportFilterParams,
  IStockValuationReportItem,
} from "@/interface";
import { REPORTS_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/reports/daily-sales` — aggregates gross, net, taxes, discounts, and payment methods. */
export async function getDailySalesReportRequest(
  params: IReportFilterParams = {},
): Promise<IDailySalesReportItem[]> {
  const res = await Axios.get<IApiEnvelope<IDailySalesReportItem[]>>(REPORTS_ENDPOINTS.dailySales, {
    params,
  });
  return unwrapArray<IDailySalesReportItem>(res.data);
}

/** `GET /v1/reports/stock-valuation` — total cost vs retail value of inventory. */
export async function getStockValuationReportRequest(
  params: { branch_id?: string } = {},
): Promise<IStockValuationReportItem[]> {
  const res = await Axios.get<IApiEnvelope<IStockValuationReportItem[]>>(
    REPORTS_ENDPOINTS.stockValuation,
    { params },
  );
  return unwrapArray<IStockValuationReportItem>(res.data);
}

/** `GET /v1/reports/cashier-performance` — cashier sales volume, average basket, and refund totals. */
export async function getCashierPerformanceReportRequest(
  params: IReportFilterParams = {},
): Promise<ICashierPerformanceItem[]> {
  const res = await Axios.get<IApiEnvelope<ICashierPerformanceItem[]>>(
    REPORTS_ENDPOINTS.cashierPerformance,
    { params },
  );
  return unwrapArray<ICashierPerformanceItem>(res.data);
}
