/** Pre-formatted money and text, shaped exactly like the backend's thermal template data. */
export interface IThermalBusiness {
  name?: string;
  address?: string | null;
  phone?: string | null;
  tin?: string | null;
}

export interface IThermalTaxLine {
  label: string;
  amount: string;
}

export interface IThermalAssets {
  qr?: string | null;
  business_logo?: string | null;
}

export interface IThermalSalesReceipt {
  business: IThermalBusiness;
  branch?: { name?: string; address?: string | null };
  document: { reference: string; issued_at: string };
  cashier?: { name?: string };
  till?: string | null;
  lines: { name: string; qty: string | number; unit: string; amount: string }[];
  totals: { subtotal: string; total: string };
  taxLines: IThermalTaxLine[];
  payment: {
    method?: string;
    reference?: string | null;
    tendered?: string;
    change_due?: string | null;
    /** Only when the customer paid the platform fee. */
    service_fee?: string | null;
    charged_total?: string | null;
  };
  assets?: IThermalAssets;
  compliance?: { sdc_id?: string | null };
  currencySymbol: string;
  notice?: string | null;
}

export interface IThermalRefundReceipt {
  business: IThermalBusiness;
  branch?: { name?: string; address?: string | null };
  document: { reference: string; issued_at: string };
  refund: {
    original_receipt: string;
    method: string;
    approved_by?: string | null;
    total: string;
    store_credit?: string | null;
  };
  lines: {
    name: string;
    qty: string | number;
    unit?: string | null;
    amount: string;
    reason?: string | null;
    condition?: string | null;
  }[];
  totals: { goods_value: string };
  cashier?: { name?: string };
  till?: string | null;
  taxLines: IThermalTaxLine[];
  assets?: IThermalAssets;
  compliance?: { sdc_id?: string | null };
  currencySymbol: string;
}

export interface IThermalZReport {
  business: { name?: string };
  branch?: { name?: string };
  report: {
    number: string;
    shift_id: string;
    till?: string | null;
    opened_at: string;
    closed_at: string;
    cashier: string;
  };
  sales: {
    gross: string;
    discounts: string;
    returns: string;
    returns_count?: number;
    net: string;
    transactions: string | number;
    voids: string;
    voids_count?: number;
  };
  taxLines: IThermalTaxLine[];
  taxTotal?: string | null;
  payments: { label: string; amount: string }[];
  drawer: {
    opening_float: string;
    cash_sales: string;
    cash_refunds: string;
    expected: string;
    counted: string;
    variance: string;
  };
}

export interface IBarcodeLabel {
  name: string;
  sku?: string | null;
  price: string;
  barcode?: string | null;
  barcode_text?: string | null;
  expiry?: string | null;
}
