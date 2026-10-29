"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  generateIdentifiersRequest,
  getIdentifierTemplatesRequest,
  previewIdentifierTemplateRequest,
  updateIdentifierTemplatesRequest,
} from "@/services/identifiers.service";

/** Generates SKUs, barcodes, batch, invoice or reference numbers from the business's templates. */
export function useGenerateIdentifiersMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: generateIdentifiersRequest,
    onSuccess: (_result, variables) => {
      if (variables.mode === "reserve") {
        queryClient.invalidateQueries({ queryKey: queryKeys.identifiers.templates() });
      }
    },
  });
}

/** Reads the numbering template in force for every identifier type. */
export function useIdentifierTemplatesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.identifiers.templates(),
    queryFn: getIdentifierTemplatesRequest,
    enabled,
    staleTime: 60_000,
  });
}

/** Saves the business's numbering templates. */
export function useUpdateIdentifierTemplatesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateIdentifierTemplatesRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.identifiers.all });
    },
  });
}

/** Validates a draft numbering template and renders its next value. */
export function usePreviewIdentifierTemplateMutation() {
  return useMutation({ mutationFn: previewIdentifierTemplateRequest });
}
