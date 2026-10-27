/**
 * What the barcode label page reads and writes. A label is printed per variant: a product with
 * options has one label (and one barcode) for each combination, so an entry here is a variant and
 * its `id` is the variant's id.
 */

/** One variant a label can be printed for. */
export interface ILabelProduct {
  /** The variant's id. */
  id: string;
  product_id: string;
  /** The variant's display name, e.g. "iPhone XR, Red / 128GB". */
  name: string;
  /** The option values joined for people, e.g. "Red / 128GB"; empty for a product with no options. */
  variant_label: string;
  sku: string | null;
  /** Manufacturer EAN-13/UPC-A, or an in-store EAN-13 / Code-128; null until one is attached. */
  barcode: string | null;
  /** "piece", "kg", "olonka", "yard", … — loose goods are priced per unit. */
  unit_of_measure: string | null;
  /** Retail price in pesewas. */
  retail_price_minor: number;
  category_name: string | null;
}

/** `PUT /v1/products/{product}/variants` with just one variant's barcode. */
export interface IUpdateProductBarcodeRequest {
  productId: string;
  variantId: string;
  barcode: string;
}
