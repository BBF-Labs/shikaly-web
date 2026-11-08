import type { IApiEnvelope, ILabelProduct, IProductWithVariants, IUpdateProductBarcodeRequest } from "@/interface";
import { BARCODE_LABEL_ENDPOINTS, PAGINATION, PRODUCT_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

function toLabelProducts(product: IProductWithVariants): ILabelProduct[] {
  return (product.variants ?? []).map((variant) => ({
    id: variant.id,
    product_id: product.id,
    name: variant.display_name || product.name,
    variant_label: variant.label ?? "",
    sku: variant.sku ?? null,
    barcode: variant.barcode || null,
    unit_of_measure: product.unit ?? "each",
    retail_price_minor: Number(variant.price_minor ?? 0),
    category_name: product.category_name ?? null,
  }));
}

/**
 * The variants a label can be printed for. Read in one page: the page filters and searches it
 * locally, and needs every barcode the business already uses to hand out a fresh in-store code.
 */
export async function getLabelProductsRequest(): Promise<ILabelProduct[]> {
  const res = await Axios.get<IApiEnvelope<IProductWithVariants[]>>(BARCODE_LABEL_ENDPOINTS.labelProducts, {
    params: { per_page: PAGINATION.MAX_PER_PAGE },
  });
  return unwrapArray<IProductWithVariants>(res.data).flatMap(toLabelProducts);
}

/** `GET /v1/products/barcode/{code}` — the variant a scanned barcode belongs to (404 when none). */
export async function getProductByBarcodeRequest(code: string): Promise<ILabelProduct> {
  const res = await Axios.get<IApiEnvelope<IProductWithVariants>>(BARCODE_LABEL_ENDPOINTS.byBarcode(code));
  const labels = toLabelProducts(res.data.data);
  return labels.find((label) => label.id === res.data.data.matched_variant_id) ?? labels.find((label) => label.barcode === code) ?? labels[0];
}

/** `PUT /v1/products/{product}/variants` — attaches a generated or scanned barcode to one variant. */
export async function updateProductBarcodeRequest({
  productId,
  variantId,
  barcode,
}: IUpdateProductBarcodeRequest): Promise<ILabelProduct> {
  const res = await Axios.put<IApiEnvelope<IProductWithVariants>>(PRODUCT_ENDPOINTS.variants(productId), {
    variants: [{ id: variantId, barcode }],
  });
  const labels = toLabelProducts(res.data.data);
  return labels.find((label) => label.id === variantId) ?? labels[0];
}
