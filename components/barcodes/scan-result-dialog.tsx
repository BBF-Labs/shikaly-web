import {
  LoaderCircle,
  PackageCheck,
  PackageSearch,
  Plus,
  ScanLine,
} from "lucide-react";

import { FormField, NoticeBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ILabelProduct } from "@/interface";

import { LabelDialog } from "./label-dialog";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

const ATTACH_SELECT_ID = "attach-product";

/** Where a lookup stands: in flight, matched, no product has the code, or the request failed. */
export type TScanLookupState = "loading" | "found" | "missing" | "error";

export interface ScanResultDialogProps {
  open: boolean;
  code: string;
  state: TScanLookupState;
  /** The matching product, when `state` is "found". */
  product?: ILabelProduct;
  errorMessage?: string;
  /** Products without a barcode, which the scanned manufacturer code can be attached to. */
  attachCandidates: ILabelProduct[];
  attachProductId: string;
  onAttachProductChange: (productId: string) => void;
  onAttach: () => void;
  attachPending: boolean;
  attachError?: string | null;
  onAddToLabels: (product: ILabelProduct) => void;
  onScanAgain: () => void;
  onClose: () => void;
}

/** What a scan found: the product (add it to the print run), or a chance to attach the new code to one. */
export function ScanResultDialog({
  open,
  code,
  state,
  product,
  errorMessage,
  attachCandidates,
  attachProductId,
  onAttachProductChange,
  onAttach,
  attachPending,
  attachError,
  onAddToLabels,
  onScanAgain,
  onClose,
}: ScanResultDialogProps) {
  const { format: formatPrice } = useBusinessCurrency();
  return (
    <LabelDialog open={open} onClose={onClose} title="Scanned barcode">
      <p className="rounded-[12px] border-[1.5px] border-border bg-stone-50 px-3.5 py-2.5 text-center font-mono text-lg font-semibold tracking-wider dark:border-border dark:bg-muted/30">
        {code}
      </p>

      {state === "loading" && (
        <p
          role="status"
          className="mt-5 flex items-center justify-center gap-2 text-sm text-stone"
        >
          <LoaderCircle
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Looking it up…
        </p>
      )}

      {state === "found" && product && (
        <div className="mt-5 flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-[12px] border border-mint-ink/20 bg-mint p-4 text-mint-ink">
            <PackageCheck
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm">
                {formatPrice(product.retail_price_minor)}
                {product.sku ? ` · SKU ${product.sku}` : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              size="sm"
              className="sm:w-auto"
              onClick={onScanAgain}
            >
              <ScanLine className="size-4" aria-hidden="true" />
              <span>Scan another</span>
            </Button>
            <Button
              variant="forest"
              size="sm"
              className="sm:w-auto"
              onClick={() => onAddToLabels(product)}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add to labels</span>
            </Button>
          </div>
        </div>
      )}

      {state === "missing" && (
        <div className="mt-5 flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-[12px] border border-ember/25 bg-ember-soft/40 p-4">
            <PackageSearch
              className="mt-0.5 size-5 shrink-0 text-ember"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">
                No product has this barcode yet.
              </span>{" "}
              If it&apos;s the maker&apos;s barcode on something you stock,
              attach it so the till finds the item.
            </p>
          </div>
          {attachCandidates.length > 0 ? (
            <>
              <FormField label="Attach to" htmlFor={ATTACH_SELECT_ID}>
                <Select
                  value={attachProductId}
                  onValueChange={(val) => val && onAttachProductChange(val)}
                >
                  <SelectTrigger id={ATTACH_SELECT_ID}>
                    <SelectValue placeholder="Choose a product without a barcode" />
                  </SelectTrigger>
                  <SelectContent>
                    {attachCandidates.map((candidate) => (
                      <SelectItem key={candidate.id} value={candidate.id}>
                        {candidate.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              {attachError && (
                <NoticeBanner live title="Couldn't attach the barcode">
                  {attachError}
                </NoticeBanner>
              )}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  className="sm:w-auto"
                  onClick={onScanAgain}
                >
                  <ScanLine className="size-4" aria-hidden="true" />
                  <span>Scan again</span>
                </Button>
                <Button
                  variant="forest"
                  size="sm"
                  className="sm:w-auto"
                  disabled={!attachProductId || attachPending}
                  onClick={onAttach}
                >
                  {attachPending ? "Attaching…" : "Attach barcode"}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-stone">
              Every product already has a barcode. Add the product first, then
              scan again.
            </p>
          )}
        </div>
      )}

      {state === "error" && (
        <div className="mt-5 flex flex-col gap-4">
          <NoticeBanner live title="Couldn't look that up">
            {errorMessage}
          </NoticeBanner>
          <Button variant="outline" size="sm" onClick={onScanAgain}>
            <ScanLine className="size-4" aria-hidden="true" />
            <span>Scan again</span>
          </Button>
        </div>
      )}
    </LabelDialog>
  );
}
