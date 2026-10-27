"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  createCategoryRequest,
  createProductRequest,
  deleteProductRequest,
  getProductRequest,
  exportProductsCsvRequest,
  importProductsCsvRequest,
  listCategoriesRequest,
  listProductsPageRequest,
  listProductsWithVariantsPageRequest,
  listProductsRequest,
  previewProductOptionsRequest,
  saveProductOptionsRequest,
  updateProductVariantsRequest,
  archiveProductVariantRequest,
  uploadProductMediaRequest,
  updateProductMediaRequest,
  reorderProductMediaRequest,
  deleteProductMediaRequest,
  type IUploadProductMediaInput,
  type IUpdateProductMediaInput,
  type IListProductsQuery,
  updateProductRequest,
} from "@/services/products.service";
import type {
  ICreateCategoryRequest,
  ICreateProductRequest,
  IImportCsvRequest,
  ISaveProductOptionsRequest,
  IUpdateProductRequest,
  IUpdateVariantsRequest,
} from "@/interface";

/** Reads products from the catalogue with optional search and category filters. */
export function useProductsQuery(params: IListProductsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.products.list(params as Record<string, unknown>),
    queryFn: () => listProductsRequest(params),
  });
}

/** Reads paginated products from the catalogue with server-side pagination. */
export function useProductsPageQuery(params: IListProductsQuery = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.products.list(params as Record<string, unknown>),
    queryFn: () => listProductsPageRequest(params),
    enabled,
  });
}

/** Reads a single product's detail, variants, and pricing by ID. */
export function useProductQuery(productId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.products.detail(productId),
    queryFn: () => getProductRequest(productId),
    enabled: enabled && !!productId,
  });
}

/** Creates a new product in the business catalogue. */
export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ICreateProductRequest) => createProductRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

/** Updates an existing product's pricing, stock settings, and attributes. */
export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: IUpdateProductRequest }) =>
      updateProductRequest(productId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(variables.productId) });
    },
  });
}

/** Deletes a product from the business catalogue. */
export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => deleteProductRequest(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

function useProductDetailInvalidation() {
  const queryClient = useQueryClient();
  return (productId: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
  };
}

/** Lists the variant combinations a set of options would generate, without saving. */
export function usePreviewProductOptionsMutation() {
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: ISaveProductOptionsRequest }) =>
      previewProductOptionsRequest(productId, data),
  });
}

/** Saves a product's options and generates its variants. */
export function useSaveProductOptionsMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: ISaveProductOptionsRequest }) =>
      saveProductOptionsRequest(productId, data),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Saves per-variant SKU, barcode, price, cost and threshold edits. */
export function useUpdateProductVariantsMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: IUpdateVariantsRequest }) =>
      updateProductVariantsRequest(productId, data),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Archives one variant of a product. */
export function useArchiveProductVariantMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: string; variantId: string }) =>
      archiveProductVariantRequest(productId, variantId),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Uploads a product photo. */
export function useUploadProductMediaMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, input }: { productId: string; input: IUploadProductMediaInput }) =>
      uploadProductMediaRequest(productId, input),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Edits a product photo's alt text, primary flag or option link. */
export function useUpdateProductMediaMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, mediaId, data }: { productId: string; mediaId: string; data: IUpdateProductMediaInput }) =>
      updateProductMediaRequest(productId, mediaId, data),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Saves a new gallery order. */
export function useReorderProductMediaMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, ids }: { productId: string; ids: string[] }) => reorderProductMediaRequest(productId, ids),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Removes a product photo. */
export function useDeleteProductMediaMutation() {
  const invalidate = useProductDetailInvalidation();
  return useMutation({
    mutationFn: ({ productId, mediaId }: { productId: string; mediaId: string }) => deleteProductMediaRequest(productId, mediaId),
    onSuccess: (_, variables) => invalidate(variables.productId),
  });
}

/** Imports products in bulk from a CSV file or payload. */
export function useImportProductsCsvMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: FormData | IImportCsvRequest) => importProductsCsvRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

/** Fetches the catalogue as CSV text. */
export function useExportProductsCsvMutation() {
  return useMutation({ mutationFn: () => exportProductsCsvRequest() });
}

/** Reads product categories for categorizing items in the catalogue. */
export function useCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => listCategoriesRequest(),
  });
}

/** Creates a new category for grouping products. */
export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ICreateCategoryRequest) => createCategoryRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

/** Reads a page of products with their typed variants, options and per-variant stock. */
export function useProductsWithVariantsPageQuery(params: IListProductsQuery = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.products.list({ ...params, withVariants: true } as Record<string, unknown>),
    queryFn: () => listProductsWithVariantsPageRequest(params),
    enabled,
  });
}
