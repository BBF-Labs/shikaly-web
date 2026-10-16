import { Check, WandSparkles } from "lucide-react";

import { NoticeBanner, PillButton } from "@/components/auth";
import type { ILabelProduct } from "@/interface";
import type { TBarcodeSymbology } from "@/lib";
import { cn } from "@/lib/utils";

import { BarcodeSvg } from "./barcode-svg";
import { LabelDialog } from "./label-dialog";

const SYMBOLOGY_OPTIONS: { value: TBarcodeSymbology; label: string; detail: string }[] = [
  {
    value: "ean13",
    label: "In-store EAN-13",
    detail: "13 digits starting 20, like a supermarket code. Every till and scanner reads it.",
  },
  {
    value: "code128",
    label: "Code-128",
    detail: "A shorter store code. Good for clothes, fabric and made-to-order items.",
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
        <legend className="mb-2 text-sm font-semibold">Barcode type</legend>
        {SYMBOLOGY_OPTIONS.map((option) => {
          const checked = option.value === symbology;
          return (
            <label
              key={option.value}
              className={cn(
                "pressable flex cursor-pointer items-start gap-3 rounded-2xl p-3.5 ring-1 transition-shadow has-focus-visible:ring-4 has-focus-visible:ring-ember/30",
                checked ? "bg-ember-soft/60 ring-ember" : "bg-white ring-charcoal/10 hover:bg-sand",
              )}
            >
              <input
                type="radio"
                name="barcode-symbology"
                value={option.value}
                checked={checked}
                onChange={() => onSymbologyChange(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ring-2",
                  checked ? "bg-ember text-white ring-ember" : "bg-white ring-charcoal/20",
                )}
              >
                {checked && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{option.label}</span>
                <span className="text-xs leading-relaxed text-stone">{option.detail}</span>
              </span>
            </label>
          );
        })}
      </fieldset>

      {first && (
        <div className="mt-4 rounded-2xl bg-sand p-4">
          <p className="text-xs font-semibold tracking-wide text-stone uppercase">Preview</p>
          <div className="mx-auto mt-2 max-w-60 rounded-lg bg-white p-2">
            <BarcodeSvg value={first} symbology={symbology} barHeight={34} />
          </div>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm" aria-label="Codes to be saved">
            {products.slice(0, LISTED_TARGETS).map((product, index) => (
              <li key={product.id} className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate">{product.name}</span>
                <span className="shrink-0 font-mono text-xs font-semibold text-charcoal">{previewCodes[index]}</span>
              </li>
            ))}
            {count > LISTED_TARGETS && (
              <li className="text-xs text-stone">and {count - LISTED_TARGETS} more</li>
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
        <PillButton variant="outline" size="md" className="sm:w-auto" onClick={onClose} disabled={pending}>
          Cancel
        </PillButton>
        <PillButton
          size="md"
          className="sm:w-auto"
          icon={<WandSparkles aria-hidden="true" />}
          pending={pending}
          onClick={onConfirm}
          disabled={count === 0}
        >
          {count === 1 ? "Save barcode" : `Save ${count} barcodes`}
        </PillButton>
      </div>
    </LabelDialog>
  );
}
