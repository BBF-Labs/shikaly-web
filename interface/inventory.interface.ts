/**
 * Inventory management interfaces (MOD-INV).
 * Governs stock levels, FEFO batches, adjustments, and low-stock alerts.
 */

export interface IStockItem {
  id: string;
  product_id?: string;
  product_name?: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  unit?: string | null;
  category?: string | null;
  category_name?: string | null;
  current_stock: number;
  on_hand?: number;
  reorder_threshold: number;
  min_threshold?: number;
  cost_price_minor?: number | null;
  retail_price_minor?: number;
  price_minor?: number;
  branch_id?: string;
}

export interface ILowStockAlert {
  product_id: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  current_stock: number;
  reorder_threshold: number;
  unit?: string | null;
  branch_id?: string;
}

export interface IBatchItem {
  id: string;
  product_id: string;
  product_name?: string;
  item_name?: string;
  batch_no: string;
  batch_number?: string;
  expires_on: string;
  expiry_date?: string;
  quantity: number;
  cost_price_minor?: number;
  status: "expired" | "expiring_soon" | "sell_first" | "good";
}

export interface IAdjustStockRequest {
  branch_id: string;
  product_id: string;
  batch_id?: string | null;
  quantity_delta: number;
  reason: string;
  note?: string | null;
}

export interface IReceiveBatchRequest {
  branch_id: string;
  product_id: string;
  batch_no: string;
  expires_on: string;
  quantity: number;
  cost_price?: number | null;
  note?: string | null;
}

export interface ITransferStockItem {
  product_id: string;
  quantity: number;
  batch_id?: string | null;
}

export interface ITransferStockRequest {
  from_branch_id: string;
  to_branch_id: string;
  items: ITransferStockItem[];
  note?: string | null;
}
