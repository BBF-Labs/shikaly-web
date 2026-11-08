/**
 * Reports and Analytics interfaces (MOD-RPT).
 * Governs daily sales summaries, stock valuations, cashier performance, and CSV exports.
 */

export type TRangePreset = "day" | "week" | "month" | "year" | "custom";
export type TReportGroupBy = "daily" | "weekly" | "monthly";

export interface IDailySalesReportItem {
  day?: string;
  date: string;
  branch_id?: string | null;
  branch_name?: string | null;
  orders?: number;
  sales_count: number;
  total_minor?: number;
  gross_sales_minor: number;
  discount_minor: number;
  net_sales_minor: number;
  tax_minor: number;
  cash_minor: number;
  momo_minor: number;
  card_minor: number;
  currency?: string;
}

export interface IPaymentMethodBreakdownItem {
  payment_method: string;
  sales_minor: number;
  orders_count: number;
  share: number;
}

export interface IBranchSalesBreakdownItem {
  branch_id: string;
  branch_name?: string;
  sales_minor: number;
  orders_count: number;
  share: number;
}

export interface IDailySalesReportResponse {
  group_by?: TReportGroupBy;
  start_date?: string | null;
  end_date?: string | null;
  branch_id?: string | null;
  branch_name?: string | null;
  cashier_user_id?: string | null;
  currency: string;
  total_orders: number;
  total_sales_minor: number;
  avg_basket_minor: number;
  cash_minor: number;
  momo_minor: number;
  card_minor: number;
  payment_methods: IPaymentMethodBreakdownItem[];
  branch_sales: IBranchSalesBreakdownItem[];
  data: IDailySalesReportItem[];
}

export interface IStockValuationReportItem {
  variant_id: string;
  product_id: string;
  display_name?: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  quantity_on_hand: number;
  cost_price_minor: number;
  selling_price_minor?: number;
  total_cost_minor?: number;
  total_retail_minor?: number;
  valuation_minor?: number;
  low_stock_threshold?: number;
  is_low_stock?: boolean;
}

export interface ICashierPerformanceItem {
  cashier_user_id: string;
  cashier_name: string;
  sales_count: number;
  total_sales_minor: number;
  average_order_value_minor?: number;
  discounts_total_minor?: number;
  tax_total_minor?: number;
  voids_count?: number;
  refunds_count: number;
  refunds_total_minor?: number;
}

export interface IReportCatalogueItem {
  id: TReportType;
  name: string;
  description: string;
  supported_range_presets: TRangePreset[];
  supported_dimensions: string[];
}

export interface IReportCatalogueResponse {
  reports: IReportCatalogueItem[];
  formats: string[];
  timezone: string;
}

export interface IReportFilterParams {
  branch_id?: string;
  range_preset?: TRangePreset;
  start_date?: string;
  end_date?: string;
  group_by?: TReportGroupBy;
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

export interface ISalesBreakdownVariantItem {
  variant_id: string;
  product_id: string;
  /** Product and variant, e.g. "iPhone XR, Red / 128GB"; null when the variant was removed. */
  display_name: string | null;
  sku: string | null;
  quantity: number;
  sales_minor: number;
}

export interface ISalesByHourItem {
  /** 1 (Monday) to 7 (Sunday). */
  weekday: number;
  /** 0 to 23, in the business's time. */
  hour: number;
  orders: number;
  sales_minor: number;
}

export interface ISalesBreakdown<T> {
  dimension: string;
  total_sales_minor: number;
  items: T[];
}
