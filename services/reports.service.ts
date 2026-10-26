import type { ISalesBreakdown } from "@/interface";
import type {
  IApiEnvelope,
  ICashierPerformanceItem,
  IDailySalesReportItem,
  IDailySalesReportResponse,
  IExportCsvRequest,
  IExportJobDetail,
  IExportJobSummary,
  IRebuildReportRequest,
  IReportFilterParams,
  IStockValuationReportItem,
} from "@/interface";
import { REPORTS_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/reports` — lists available reporting catalogues and aggregate datasets. */
export async function listReportCatalogueRequest(): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(REPORTS_ENDPOINTS.reports);
  return unwrapArray(res.data);
}

/** `GET /v1/reports/daily-sales` — aggregates gross, net, taxes, discounts, and payment methods. */
export async function getDailySalesReportRequest(
  params: IReportFilterParams = {},
): Promise<IDailySalesReportResponse> {
  const res = await Axios.get<IApiEnvelope<IDailySalesReportResponse>>(REPORTS_ENDPOINTS.dailySales, {
    params,
  });
  return res.data.data;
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

/** `GET /v1/reports/export/csv` — streams direct CSV export for specified report type. */
export async function exportReportsCsvRequest(params: IExportCsvRequest): Promise<Blob> {
  const res = await Axios.get(REPORTS_ENDPOINTS.exportCsv, {
    params,
    responseType: "blob",
  });
  return res.data;
}

/** `POST /v1/reports/export/jobs` — enqueues an asynchronous CSV report export job. */
export async function createExportJobRequest(data: IExportCsvRequest): Promise<IExportJobSummary> {
  const res = await Axios.post<IApiEnvelope<IExportJobSummary>>(REPORTS_ENDPOINTS.exportJobs, data);
  return res.data.data;
}

/** `GET /v1/reports/export/jobs/{id}` — retrieves status and progress of an export job. */
export async function getExportJobRequest(jobId: string): Promise<IExportJobDetail> {
  const res = await Axios.get<IApiEnvelope<IExportJobDetail>>(REPORTS_ENDPOINTS.exportJob(jobId));
  return res.data.data;
}

/** `GET /v1/reports/export/jobs/{id}/download` — downloads generated CSV artifact for a completed export job. */
export async function downloadExportJobRequest(jobId: string): Promise<Blob> {
  const res = await Axios.get(REPORTS_ENDPOINTS.exportJobDownload(jobId), {
    responseType: "blob",
  });
  return res.data;
}

/** `POST /v1/reports/rebuild` — triggers daily sales report cache recomputation. */
export async function rebuildDailySalesReportRequest(data: IRebuildReportRequest = {}): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(REPORTS_ENDPOINTS.rebuild, data);
  return res.data.data;
}

/** `GET /v1/reports/{reportId}/results` — computes or retrieves precomputed report results. */
export async function getReportResultsRequest(reportId: string): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(REPORTS_ENDPOINTS.results(reportId));
  return unwrapArray(res.data);
}

/** `GET /v1/reports/sales-by-product|sales-by-hour/results`, keeping the totals the plain list request drops. */
export async function getSalesBreakdownRequest<T>(reportId: string, params: IReportFilterParams): Promise<ISalesBreakdown<T>> {
  const res = await Axios.get<IApiEnvelope<ISalesBreakdown<T>>>(REPORTS_ENDPOINTS.results(reportId), { params });
  return res.data.data;
}
