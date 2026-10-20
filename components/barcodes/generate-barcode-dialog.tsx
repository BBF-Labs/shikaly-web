import { Barcode } from "lucide-react";

import { NoticeBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { OptionCard } from "@/components/ui/option-card";
import type { ILabelProduct } from "@/interface";
import type { TBarcodeSymbology } from "@/lib";
import { cn } from "@/lib/utils";

import { BarcodeSvg } from "./barcode-svg";
import { LabelDialog } from "./label-dialog";

const SYMBOLOGY_OPTIONS: {
  value: TBarcodeSymbology;
  label: string;
  detail: string;
}[] = [
  {
    value: "ean13",
    label: "In-store EAN-13",
    detail:
      "13 digits starting 20, like a supermarket code. Every till and scanner reads it.",
  },
  {
    value: "code128",
    label: "Code-128",
    detail:
      "A shorter store code. Good for clothes, fabric and made-to-order items.",
  },
];

/** How many "will get" rows the dialog lists before summarising the rest. */
const LISTED_TARGETS = 4;

export interface GenerateBarcodeDialogProps {
  open: boolean;
  /** The products about to get a code. */
  products: ILabelProduct[];
  symbology: TBarcodeSymbology;
  onSymbologyChange: (symbology: TBarcodeSymbology) => void;
  /** The codes each product will get, in the same order (worked out by the page). */
  previewCodes: string[];
  pending: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** Choose a symbology and save fresh, unique in-store barcodes for products that have none. */
export function GenerateBarcodeDialog({
  open,
  products,
  symbology,
  onSymbologyChange,
  previewCodes,
  pending,
  error,
  onConfirm,
  onClose,
}: GenerateBarcodeDialogProps) {
  const count = products.length;
  const first = previewCodes[0];

  return (
    <LabelDialog
      open={open}
      onClose={onClose}
      title={count === 1 ? "Generate a barcode" : `Generate ${count} barcodes`}
      description={
        count === 1
          ? `For ${products[0]?.name ?? "this item"}. It's saved to the product, so every till finds it.`
          : "Each item gets its own code, saved to the product so every till finds it."
      }
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-foreground">
          Barcode type
        </legend>
        <div
          role="radiogroup"
          aria-label="Barcode symbology"
          className="flex flex-col gap-2"
        >
          {SYMBOLOGY_OPTIONS.map((option) => (
            <OptionCard
              key={option.value}
              selected={option.value === symbology}
              onClick={() => onSymbologyChange(option.value)}
              title={option.label}
              description={option.detail}
            />
          ))}
        </div>
      </fieldset>

      {first && (
        <div className="mt-4 rounded-[12px] border-[1.5px] border-border bg-stone-50 p-4 dark:border-border dark:bg-muted/30">
          <p className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
            Preview
          </p>
          <div className="mx-auto mt-2 max-w-60 rounded-[8px] border border-border bg-white p-2">
            <BarcodeSvg value={first} symbology={symbology} barHeight={34} />
          </div>
          <ul
            className="mt-3 flex flex-col gap-1.5 text-sm"
            aria-label="Codes to be saved"
          >
            {products.slice(0, LISTED_TARGETS).map((product, index) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-3"
              >
                <span className="min-w-0 truncate">{product.name}</span>
                <span className="shrink-0 font-mono text-xs font-semibold text-charcoal">
                  {previewCodes[index]}
                </span>
              </li>
            ))}
            {count > LISTED_TARGETS && (
              <li className="text-xs text-stone">
                and {count - LISTED_TARGETS} more
              </li>
            )}
          </ul>
        </div>
      )}

      {error && (
        <NoticeBanner live title="Couldn't save the barcodes" className="mt-4">
          {error}
        </NoticeBanner>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={onClose}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button
          variant="forest"
          size="sm"
          onClick={onConfirm}
          disabled={count === 0 || pending}
        >
          <Barcode className="size-3.5" aria-hidden="true" />
          <span>{count === 1 ? "Save barcode" : `Save ${count} barcodes`}</span>
        </Button>
      </div>
    </LabelDialog>
  );
}
