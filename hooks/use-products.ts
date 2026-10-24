"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  createCategoryRequest,
  createProductRequest,
  deleteProductRequest,
  getProductRequest,
  importProductsCsvRequest,
  listCategoriesRequest,
  listProductsPageRequest,
  listProductsRequest,
  type IListProductsQuery,
  updateProductRequest,
} from "@/services/products.service";
import type { ICreateCategoryRequest, ICreateProductRequest, IImportCsvRequest, IUpdateProductRequest } from "@/interface";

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
