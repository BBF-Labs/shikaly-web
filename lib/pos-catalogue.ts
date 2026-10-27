import type { IPosProduct, IPosSellable, IProductWithVariants, IVariant } from "@/interface";

/** The till's view of one variant: everything a cart line needs, priced and counted for the branch. */
function toSellable(product: IProductWithVariants, variant: IVariant): IPosSellable {
  return {
    variant_id: variant.id,
    product_id: product.id,
    name: product.name,
    label: variant.label ?? "",
    display_name: variant.display_name || product.name,
    sku: variant.sku ?? "",
    barcode: variant.barcode || null,
    category: product.category_name ?? null,
    unit: product.unit ?? null,
    price_minor: Number(variant.price_minor ?? 0),
    stock_qty: Number(variant.stock_qty ?? 0),
    image_url: variant.image_url ?? product.image_url ?? null,
    option_values: variant.option_values ?? {},
    is_regulated: !!product.is_regulated,
    is_taxable: false,
    batch: null,
  };
}

/** A catalogue product (`GET /v1/products`) as the till shows and sells it. */
export function toPosProduct(product: IProductWithVariants): IPosProduct {
  const variants = (product.variants ?? []).map((variant) => toSellable(product, variant));
  const prices = variants.map((variant) => variant.price_minor);
  return {
    id: product.id,
    name: product.name,
    category: product.category_name ?? null,
    unit: product.unit ?? null,
    image_url: product.image_url ?? null,
    options: Array.isArray(product.options) ? product.options : [],
    variants,
    price_min_minor: prices.length > 0 ? Math.min(...prices) : Number(product.price_minor ?? 0),
    price_max_minor: prices.length > 0 ? Math.max(...prices) : Number(product.price_minor ?? 0),
    stock_qty: variants.reduce((sum, variant) => sum + variant.stock_qty, 0),
  };
}

/** Every variant of every product, flat: what scanning, offline lookups and held carts search. */
export function flattenSellables(products: IPosProduct[]): IPosSellable[] {
  return products.flatMap((product) => product.variants);
}

/** The variant a scanned or typed code belongs to: its barcode or SKU, exactly. */
export function findSellableByCode(products: IPosProduct[], code: string): IPosSellable | null {
  const needle = code.trim();
  if (!needle) return null;
  const lower = needle.toLowerCase();
  for (const product of products) {
    for (const variant of product.variants) {
      if (variant.barcode === needle || variant.sku.toLowerCase() === lower) return variant;
    }
  }
  return null;
}

/** Whether a product needs the variant picker: more than one way to sell it. */
export function hasChoices(product: IPosProduct): boolean {
  return product.variants.length > 1;
}

/** Whether the product's variants differ in price, so the card reads "from X". */
export function hasPriceRange(product: IPosProduct): boolean {
  return product.price_max_minor > product.price_min_minor;
}
