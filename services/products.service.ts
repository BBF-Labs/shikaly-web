import type {
  IApiEnvelope,
  ICategory,
  ICreateCategoryRequest,
  ICreateProductRequest,
  IImportCsvRequest,
  IOptionsPreview,
  IProduct,
  IProductCsvExport,
  IProductCsvImportResult,
  IProductMedia,
  IProductWithVariants,
  ISaveProductOptionsRequest,
  IUpdateProductRequest,
  IUpdateVariantsRequest,
  IPage,
} from "@/interface";
import { CATEGORY_ENDPOINTS, PRODUCT_ENDPOINTS, unwrapArray, unwrapPage } from "@/lib";
import Axios from "@/utils/axios";

export interface IListProductsQuery {
  search?: string;
  category?: string;
  category_id?: string;
  branch_id?: string;
  page?: number;
  per_page?: number;
}

/** `GET /v1/products` — retrieves list of catalogue products. */
export async function listProductsRequest(params: IListProductsQuery = {}): Promise<IProduct[]> {
  const res = await Axios.get<IApiEnvelope<IProduct[]>>(PRODUCT_ENDPOINTS.products, {
    params,
  });
  return unwrapArray<IProduct>(res.data);
}

/** `GET /v1/products` — retrieves paginated list of catalogue products. */
export async function listProductsPageRequest(params: IListProductsQuery = {}): Promise<IPage<IProduct>> {
  const res = await Axios.get<IApiEnvelope<IProduct[]>>(PRODUCT_ENDPOINTS.products, {
    params,
  });
  return unwrapPage<IProduct>(res.data);
}

/** `GET /v1/products/{id}` — retrieves a single product by ID. */
export async function getProductRequest(productId: string): Promise<IProductWithVariants> {
  const res = await Axios.get<IApiEnvelope<IProductWithVariants>>(PRODUCT_ENDPOINTS.product(productId));
  return res.data.data;
}

/** `POST /v1/products` — creates a new product in the business catalogue. */
export async function createProductRequest(data: ICreateProductRequest): Promise<IProduct> {
  const res = await Axios.post<IApiEnvelope<IProduct>>(PRODUCT_ENDPOINTS.products, data);
  return res.data.data;
}

/** `PUT /v1/products/{id}` — updates product details, pricing, and stock rules. */
export async function updateProductRequest(productId: string, data: IUpdateProductRequest): Promise<IProduct> {
  const res = await Axios.put<IApiEnvelope<IProduct>>(PRODUCT_ENDPOINTS.product(productId), data);
  return res.data.data;
}

/** `DELETE /v1/products/{id}` — removes a product from the catalogue. */
export async function deleteProductRequest(productId: string): Promise<unknown> {
  const res = await Axios.delete<IApiEnvelope<unknown>>(PRODUCT_ENDPOINTS.product(productId));
  return res.data.data;
}

/** `POST /v1/products/import/csv` — bulk imports products from CSV payload or file. */
export async function importProductsCsvRequest(data: FormData | IImportCsvRequest): Promise<IProductCsvImportResult> {
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  const res = await Axios.post<IApiEnvelope<IProductCsvImportResult>>(PRODUCT_ENDPOINTS.importCsv, data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return res.data.data;
}

/** `POST /v1/products/{id}/options/preview` — lists the combinations a set of options would produce. */
export async function previewProductOptionsRequest(productId: string, data: ISaveProductOptionsRequest): Promise<IOptionsPreview> {
  const res = await Axios.post<IApiEnvelope<IOptionsPreview>>(PRODUCT_ENDPOINTS.optionsPreview(productId), data);
  return res.data.data;
}

/** `PUT /v1/products/{id}/options` — saves option definitions and generates the missing variants. */
export async function saveProductOptionsRequest(productId: string, data: ISaveProductOptionsRequest): Promise<IProductWithVariants> {
  const res = await Axios.put<IApiEnvelope<IProductWithVariants>>(PRODUCT_ENDPOINTS.options(productId), data);
  return res.data.data;
}

/** `PUT /v1/products/{id}/variants` — updates SKU, barcode, price, cost and threshold per variant. */
export async function updateProductVariantsRequest(productId: string, data: IUpdateVariantsRequest): Promise<IProductWithVariants> {
  const res = await Axios.put<IApiEnvelope<IProductWithVariants>>(PRODUCT_ENDPOINTS.variants(productId), data);
  return res.data.data;
}

/** `DELETE /v1/products/{id}/variants/{variant}` — archives a variant. */
export async function archiveProductVariantRequest(productId: string, variantId: string): Promise<IProductWithVariants> {
  const res = await Axios.delete<IApiEnvelope<IProductWithVariants>>(PRODUCT_ENDPOINTS.variant(productId, variantId));
  return res.data.data;
}

export interface IUploadProductMediaInput {
  file: File;
  alt?: string;
  is_primary?: boolean;
  variant_id?: string | null;
  option_name?: string | null;
  option_value?: string | null;
}

/** `POST /v1/products/{id}/media` — uploads a photo; renditions are generated in the background. */
export async function uploadProductMediaRequest(productId: string, input: IUploadProductMediaInput): Promise<IProductMedia> {
  const form = new FormData();
  form.append("file", input.file);
  if (input.alt) form.append("alt", input.alt);
  if (input.is_primary) form.append("is_primary", "1");
  if (input.variant_id) form.append("variant_id", input.variant_id);
  if (input.option_name && input.option_value) {
    form.append("option_name", input.option_name);
    form.append("option_value", input.option_value);
  }
  const res = await Axios.post<IApiEnvelope<IProductMedia>>(PRODUCT_ENDPOINTS.media(productId), form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data;
}

export interface IUpdateProductMediaInput {
  alt?: string | null;
  is_primary?: boolean;
  variant_id?: string | null;
  option_name?: string | null;
  option_value?: string | null;
}

/** `PUT /v1/products/{id}/media/{media}` — edits alt text, primary flag and the option or variant it shows for. */
export async function updateProductMediaRequest(productId: string, mediaId: string, data: IUpdateProductMediaInput): Promise<IProductMedia> {
  const res = await Axios.put<IApiEnvelope<IProductMedia>>(PRODUCT_ENDPOINTS.mediaItem(productId, mediaId), data);
  return res.data.data;
}

/** `PUT /v1/products/{id}/media/reorder` — sets the gallery order. */
export async function reorderProductMediaRequest(productId: string, ids: string[]): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(PRODUCT_ENDPOINTS.mediaReorder(productId), { ids });
  return res.data.data;
}

/** `DELETE /v1/products/{id}/media/{media}` — removes a photo. */
export async function deleteProductMediaRequest(productId: string, mediaId: string): Promise<unknown> {
  const res = await Axios.delete<IApiEnvelope<unknown>>(PRODUCT_ENDPOINTS.mediaItem(productId, mediaId));
  return res.data.data;
}

/** `GET /v1/products/export/csv` — the catalogue as CSV in the Shopify layout. */
export async function exportProductsCsvRequest(): Promise<IProductCsvExport> {
  const res = await Axios.get<IApiEnvelope<IProductCsvExport>>(PRODUCT_ENDPOINTS.exportCsv);
  return res.data.data;
}

/** `GET /v1/categories` — retrieves list of product categories. */
export async function listCategoriesRequest(): Promise<ICategory[]> {
  const res = await Axios.get<IApiEnvelope<ICategory[]>>(CATEGORY_ENDPOINTS.categories);
  return unwrapArray<ICategory>(res.data);
}

/** `POST /v1/categories` — creates a new product category. */
export async function createCategoryRequest(data: ICreateCategoryRequest): Promise<ICategory> {
  const res = await Axios.post<IApiEnvelope<ICategory>>(CATEGORY_ENDPOINTS.categories, data);
  return res.data.data;
}

/** `GET /v1/products` — a page of products with their typed variants, options and stock. */
export async function listProductsWithVariantsPageRequest(params: IListProductsQuery = {}): Promise<IPage<IProductWithVariants>> {
  const res = await Axios.get<IApiEnvelope<IProductWithVariants[]>>(PRODUCT_ENDPOINTS.products, {
    params,
  });
  return unwrapPage<IProductWithVariants>(res.data);
}
