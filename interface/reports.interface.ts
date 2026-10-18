/**
 * Reports and Analytics interfaces (MOD-RPT).
 * Governs daily sales summaries, stock valuations, cashier performance, and CSV exports.
 */

export interface IDailySalesReportItem {
  date: string;
  branch_id?: string | null;
  sales_count: number;
  gross_sales_minor: number;
  discount_minor: number;
  net_sales_minor: number;
  tax_minor: number;
  cash_minor: number;
  momo_minor: number;
  card_minor: number;
}

export interface IStockValuationReportItem {
  product_id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  category_name: string | null;
  quantity_on_hand: number;
  cost_price_minor: number;
  retail_price_minor: number;
  valuation_minor: number;
}

export interface ICashierPerformanceItem {
  cashier_user_id: string;
  cashier_name: string;
  sales_count: number;
  total_sales_minor: number;
  discounts_minor: number;
  refunds_count: number;
  refunds_minor: number;
}

export interface IReportFilterParams {
  branch_id?: string;
  from?: string;
  to?: string;
  interval?: "day" | "week" | "month";
  cashier_user_id?: string;
}

export type TReportType =
  | "daily-sales"
  | "stock-valuation"
  | "cashier-performance"
  | "sales-by-product"
  | "sales-by-payment-method"
  | "sales-by-staff";

export interface IRebuildReportRequest {
  branch_id?: string | null;
}

export interface IExportJobSummary {
  job_id: string;
  report_type: string;
  status: "queued" | "processing" | "completed" | "failed" | string;
  created_at?: string | null;
}

export interface IExportJobDetail {
  job_id: string;
  report_type: string;
  status: "queued" | "processing" | "completed" | "failed" | string;
  rows_count: number;
  file_size_bytes: number;
  file_sha256?: string | null;
  completed_at?: string | null;
  download_url?: string | null;
}
