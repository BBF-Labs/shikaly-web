/**
 * Inventory management interfaces (MOD-INV).
 * Governs stock levels, FEFO batches, adjustments, and low-stock alerts.
 */

/** One variant's stock in a branch (`GET /v1/inventory/stock`). */
export interface IStockItem {
  id: string;
  product_id?: string;
  variant_id?: string;
  product_name?: string;
  /** Product and variant, e.g. "iPhone XR, Red / 128GB". */
  display_name?: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  unit?: string | null;
  category?: string | null;
  category_name?: string | null;
  current_stock: number;
  quantity_on_hand?: number;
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
  variant_id: string;
  name: string;
  display_name?: string;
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
  variant_id?: string;
  product_name?: string;
  display_name?: string;
  item_name?: string;
  batch_no: string;
  batch_number?: string;
  expires_on: string;
  expiry_date?: string;
  quantity: number;
  cost_price_minor?: number;
  status: "expired" | "expiring_soon" | "sell_first" | "good";
}

export type TStockAdjustmentReason =
  | "adjustment"
  | "damage"
  | "expiry"
  | "count"
  | "receipt"
  | "sale"
  | "return";

export interface IAdjustStockItem {
  variant_id: string;
  quantity_delta: number;
  batch_id?: string | null;
  reason?: TStockAdjustmentReason;
  note?: string | null;
}

export interface IAdjustStockRequest {
  branch_id: string;
  variant_id?: string;
  batch_id?: string | null;
  quantity_delta?: number;
  reason?: TStockAdjustmentReason;
  note?: string | null;
  supplier_id?: string | null;
  supplier_name?: string | null;
  items?: IAdjustStockItem[];
}

export interface IReceiveBatchRequest {
  branch_id: string;
  variant_id: string;
  batch_no?: string | null;
  expires_on?: string | null;
  quantity: number;
  cost_price?: number | null;
  note?: string | null;
  supplier_id?: string | null;
  supplier_name?: string | null;
}

export interface ISupplier {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  last_used_at: string | null;
  created_at: string | null;
}

export interface ICreateSupplierRequest {
  name: string;
  phone?: string | null;
  email?: string | null;
  notes?: string | null;
}

export type TUpdateSupplierRequest = Partial<ICreateSupplierRequest>;

export interface IMergeSuppliersRequest {
  source_ids: string[];
}

export interface ITransferStockItem {
  variant_id: string;
  quantity: number;
  batch_id?: string | null;
}

export interface ITransferStockRequest {
  from_branch_id: string;
  to_branch_id: string;
  items: ITransferStockItem[];
  note?: string | null;
}

export type TLocationKind =
  | "branch_store"
  | "warehouse"
  | "distribution_center"
  | "quarantine"
  | "backroom"
  | "sub_location"
  | "transit"
  | "consignment"
  | "damaged";

export interface IStockLocation {
  id: string;
  business_id: string;
  branch_id?: string | null;
  parent_location_id?: string | null;
  code: string;
  name: string;
  kind: TLocationKind;
  is_sellable: boolean;
  is_default_for_branch: boolean;
  region_id?: string | null;
  digital_address?: string | null;
  archived_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ICreateStockLocationRequest {
  branch_id?: string | null;
  parent_location_id?: string | null;
  code?: string;
  name: string;
  kind?: TLocationKind;
  is_sellable?: boolean;
  digital_address?: string | null;
}

export type TTransferStatus = "draft" | "in_transit" | "received" | "partially_received" | "cancelled";

export interface IStockTransferLine {
  id: string;
  transfer_id: string;
  product_id: string;
  variant_id: string;
  sku?: string | null;
  /** Product and variant, e.g. "iPhone XR, Red / 128GB". */
  display_name?: string | null;
  source_batch_id: string;
  destination_batch_id?: string | null;
  quantity_dispatched: number;
  quantity_received: number;
}

export interface IStockTransfer {
  id: string;
  business_id: string;
  reference_no: string;
  source_location_id: string;
  destination_location_id: string;
  status: TTransferStatus;
  note?: string | null;
  dispatched_by?: string | null;
  received_by?: string | null;
  dispatched_at?: string | null;
  received_at?: string | null;
  source_location?: IStockLocation;
  destination_location?: IStockLocation;
  lines?: IStockTransferLine[];
  created_at?: string;
  updated_at?: string;
}

export interface ICreateStockTransferOrderLine {
  variant_id: string;
  batch_id: string;
  quantity: number;
}

export interface ICreateStockTransferOrderRequest {
  source_location_id: string;
  destination_location_id: string;
  notes?: string | null;
  auto_dispatch?: boolean;
  single_step?: boolean;
  lines: ICreateStockTransferOrderLine[];
}

export interface IReceiveStockTransferRequest {
  received_quantities?: Record<string, number>;
  note?: string | null;
}

