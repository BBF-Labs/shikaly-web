"use client";

import { toast } from "sonner";

import { useGenerateIdentifiersMutation } from "@/hooks/use-identifiers";
import type { IIdentifierContext, TIdentifierMode, TIdentifierType } from "@/interface";
import { describeRequestError } from "@/lib";

// Batch and purchase-order numbers come off a sequence, so generating one reserves it; SKUs and
// barcodes are only previewed and checked for uniqueness again on save.
const RESERVED_TYPES: ReadonlySet<TIdentifierType> = new Set(["batch", "invoice", "purchase_order", "supplier_ref"]);

/** Generates a field value from the business's numbering templates, toasting the reason on failure. */
export function useIdentifierActions() {
  const generate = useGenerateIdentifiersMutation();

  const generateIdentifier = async (type: TIdentifierType, context?: IIdentifierContext): Promise<string | null> => {
    const mode: TIdentifierMode = RESERVED_TYPES.has(type) ? "reserve" : "preview";
    try {
      const generated = await generate.mutateAsync({ type, context, mode });
      return generated.values[0] ?? null;
    } catch (error) {
      toast.error(describeRequestError(error) || "Couldn't generate a number. Try again.");
      return null;
    }
  };

  return { generateIdentifier, isGenerating: generate.isPending };
}
