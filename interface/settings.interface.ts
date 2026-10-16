/**
 * Business Operational Settings interfaces (MOD-TEN).
 * Governs receipt headers/footers, tax rules, offline policies, and manager approval gates.
 */

export interface IBusinessSettings {
  receipt_header_text?: string | null;
  receipt_footer_text?: string | null;
  low_stock_threshold?: number;
  allow_offline_sales?: boolean;
  tax_pricing_mode?: "inclusive" | "exclusive";
  tax_rate_bp?: number;
  require_manager_for_discounts?: boolean;
  require_manager_for_voids?: boolean;
  enable_batch_tracking?: boolean;
  [key: string]: unknown;
}

export interface IUpdateSettingsRequest {
  settings: Record<string, unknown> | string[];
}
