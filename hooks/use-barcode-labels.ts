"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  getLabelProductsRequest,
  getProductByBarcodeRequest,
  updateProductBarcodeRequest,
} from "@/services/barcode-labels.service";

/** The products the label page lists, with their current barcodes. */
export function useLabelProductsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.barcodeLabels.products(),
    queryFn: getLabelProductsRequest,
    enabled,
  });
}

/** Looks up the product a scanned code belongs to; idle until there's a code. */
export function useProductByBarcodeQuery(code: string) {
  return useQuery({
    queryKey: queryKeys.barcodeLabels.lookup(code),
    queryFn: () => getProductByBarcodeRequest(code),
    enabled: !!code,
    // A scan is a fresh question each time: a code attached a moment ago must be found.
    staleTime: 0,
  });
}

/** Saves a product's barcode, then refreshes the label list and lookups. */
export function useUpdateProductBarcodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProductBarcodeRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.barcodeLabels.all }),
  });
}
