import type {
  IApiEnvelope,
  ICategory,
  ICreateCategoryRequest,
  ICreateProductRequest,
  IImportCsvRequest,
  IProduct,
  IUpdateProductRequest,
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
export async function getProductRequest(productId: string): Promise<IProduct> {
  const res = await Axios.get<IApiEnvelope<IProduct>>(PRODUCT_ENDPOINTS.product(productId));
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
export async function importProductsCsvRequest(data: FormData | IImportCsvRequest): Promise<unknown> {
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  const res = await Axios.post<IApiEnvelope<unknown>>(PRODUCT_ENDPOINTS.importCsv, data, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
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
