import type { IApiEnvelope, ILabelProduct, IUpdateProductBarcodeRequest } from "@/interface";
import { BARCODE_LABEL_ENDPOINTS, PAGINATION, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/**
 * The products a label can be printed for (mock-only path today; see `BARCODE_LABEL_ENDPOINTS`).
 * Read in one page: the page filters and searches it locally, and needs every barcode the
 * business already uses to hand out a fresh in-store code.
 */
export async function getLabelProductsRequest(): Promise<ILabelProduct[]> {
  const res = await Axios.get<IApiEnvelope<ILabelProduct[]>>(BARCODE_LABEL_ENDPOINTS.labelProducts, {
    params: { per_page: PAGINATION.MAX_PER_PAGE },
  });
  return unwrapArray<ILabelProduct>(res.data);
}

/** `GET /v1/products/barcode/{code}` — the product a scanned barcode belongs to (404 when none). */
export async function getProductByBarcodeRequest(code: string): Promise<ILabelProduct> {
  const res = await Axios.get<IApiEnvelope<ILabelProduct>>(BARCODE_LABEL_ENDPOINTS.byBarcode(code));
  return res.data.data;
}

/** `PUT /v1/products/{product}` — attaches a generated or scanned barcode to a product. */
export async function updateProductBarcodeRequest({
  productId,
  barcode,
}: IUpdateProductBarcodeRequest): Promise<ILabelProduct> {
  const res = await Axios.put<IApiEnvelope<ILabelProduct>>(BARCODE_LABEL_ENDPOINTS.product(productId), {
    barcode,
  });
  return res.data.data;
}
