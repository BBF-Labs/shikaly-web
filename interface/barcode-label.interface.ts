/**
 * Products as the barcode label page (§21.7) reads and writes them. `/v1/products/**` is a 501
 * stub on the backend today, so these shapes are hand-written from the catalogue schema
 * (`products`: name, sku, barcode, unit_of_measure, is_active) plus a guessed
 * `retail_price_minor` (the default variant's price, which lives on `product_variants`): confirm
 * them against a real response when MOD-CAT lands.
 */

/** One product a label can be printed for. */
export interface ILabelProduct {
  id: string;
  name: string;
  sku: string | null;
  /** Manufacturer EAN-13/UPC-A, or an in-store EAN-13 / Code-128; null until one is attached. */
  barcode: string | null;
  /** "piece", "kg", "olonka", "yard", … — loose goods are priced per unit. */
  unit_of_measure?: string | null;
  unit?: string | null;
  /** Retail price in pesewas. */
  retail_price_minor: number;
  price_minor?: number;
  retail_price?: string;
  category_name?: string | null;
  is_active?: boolean;
}

/** `PUT /v1/products/{product}` with just the barcode. */
export interface IUpdateProductBarcodeRequest {
  productId: string;
  barcode: string;
}
