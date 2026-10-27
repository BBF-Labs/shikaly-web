import { Barcode, Check, LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EditorSection, Field, FIELD_INPUT_CLASS } from "@/components/product-editor/field";
import { applyPriceToAll, type IVariantDraft } from "@/lib";

export interface VariantGridProps {
  drafts: IVariantDraft[];
  onChange: (drafts: IVariantDraft[]) => void;
  isPlain: boolean;
  mode: "create" | "edit";
  currencySymbol: string;
  canGenerateBarcode: boolean;
  dirty: boolean;
  isSaving: boolean;
  error: string | null;
  onSave: () => void;
  onArchive: (variantId: string) => Promise<void>;
  unsavedOptions: boolean;
}

type TDraftField = "sku" | "barcode" | "price" | "cost" | "threshold";

function formatStock(stock: number | null): string {
  if (stock === null) return "New";
  return Number.isInteger(stock) ? String(stock) : stock.toFixed(2);
}

export function VariantGrid(props: VariantGridProps) {
  const { drafts, onChange, isPlain, mode, currencySymbol, canGenerateBarcode, dirty, isSaving, error, unsavedOptions } = props;
  const [bulkPrice, setBulkPrice] = useState("");
  const [archiving, setArchiving] = useState<IVariantDraft | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const patch = (key: string, changes: Partial<IVariantDraft>) =>
    onChange(drafts.map((draft) => (draft.key === key ? { ...draft, ...changes } : draft)));

  const setField = (key: string, field: TDraftField, value: string) => patch(key, { [field]: value });

  const confirmArchive = async () => {
    if (!archiving?.id) return;
    setIsArchiving(true);
    try {
      await props.onArchive(archiving.id);
    } catch {
      // The action already showed the reason.
    } finally {
      setIsArchiving(false);
      setArchiving(null);
    }
  };

  const saveButton =
    mode === "edit" ? (
      <Button type="button" variant="forest" onClick={props.onSave} disabled={!dirty || isSaving || unsavedOptions}>
        {isSaving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
        <span>{isPlain ? "Save pricing" : "Save variants"}</span>
      </Button>
    ) : null;

  const barcodeCell = (draft: IVariantDraft, id: string) => (
    <div className="flex flex-col gap-1.5">
      <Input
        id={id}
        value={draft.autoBarcode && !draft.barcode ? "" : draft.barcode}
        className={`${FIELD_INPUT_CLASS} font-mono`}
        placeholder={draft.autoBarcode ? "Generated on save" : "Scan or type"}
        disabled={draft.autoBarcode}
        inputMode="numeric"
        onChange={(event) => setField(draft.key, "barcode", event.target.value)}
      />
      {canGenerateBarcode && !draft.barcode ? (
        <label className="flex min-h-6 cursor-pointer items-center gap-2 text-xs font-medium">
          <Checkbox checked={draft.autoBarcode} onChange={(event) => patch(draft.key, { autoBarcode: event.target.checked })} />
          <Barcode className="size-3.5" aria-hidden="true" />
          <span>Generate a barcode</span>
        </label>
      ) : null}
    </div>
  );

  if (isPlain) {
    const draft = drafts[0];
    if (!draft) return null;
    return (
      <EditorSection id="variants" title="Price and codes" description="How this product is priced and found at the till." action={saveButton}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={`Selling price (${currencySymbol})`}>
            {(id) => (
              <Input id={id} value={draft.price} className={`${FIELD_INPUT_CLASS} font-mono`} inputMode="decimal" placeholder="0.00" onChange={(event) => setField(draft.key, "price", event.target.value)} />
            )}
          </Field>
          <Field label={`Cost price (${currencySymbol})`}>
            {(id) => (
              <Input id={id} value={draft.cost} className={`${FIELD_INPUT_CLASS} font-mono`} inputMode="decimal" placeholder="0.00" onChange={(event) => setField(draft.key, "cost", event.target.value)} />
            )}
          </Field>
          <Field label="SKU" hint="Leave blank and one is made for you.">
            {(id) => <Input id={id} value={draft.sku} className={`${FIELD_INPUT_CLASS} font-mono`} placeholder="e.g. PARA-500" autoCapitalize="characters" onChange={(event) => setField(draft.key, "sku", event.target.value)} />}
          </Field>
          <Field label="Barcode">{(id) => barcodeCell(draft, id)}</Field>
          {mode === "edit" ? (
            <p className="text-sm text-stone dark:text-muted-foreground sm:col-span-2">
              In stock: <span className="font-mono font-semibold text-foreground">{formatStock(draft.stock)}</span>. Change stock from Inventory.
            </p>
          ) : null}
        </div>
        {error ? <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p> : null}
      </EditorSection>
    );
  }

  return (
    <EditorSection id="variants"
      title="Variants"
      description={`${drafts.length} ${drafts.length === 1 ? "variant" : "variants"}. Each has its own price, codes and stock.`}
      action={saveButton}
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end">
        <Field label={`Set price for all (${currencySymbol})`} className="sm:w-56">
          {(id) => (
            <Input id={id} value={bulkPrice} className={`${FIELD_INPUT_CLASS} font-mono`} inputMode="decimal" placeholder="0.00" onChange={(event) => setBulkPrice(event.target.value)} />
          )}
        </Field>
        <Button type="button" variant="outline" disabled={!bulkPrice.trim()} onClick={() => onChange(applyPriceToAll(drafts, bulkPrice.trim()))}>
          Apply to all
        </Button>
      </div>

      {unsavedOptions ? (
        <p className="mb-3 rounded-2xl bg-(--lp-raise,var(--bg-2)) p-3 text-sm text-stone dark:text-muted-foreground">
          Save the options above first. The variants below match the saved options.
        </p>
      ) : null}

      <div className="hidden overflow-x-auto rounded-[1.25rem] ring-1 ring-border md:block">
        <Table>
          <TableHeader className="bg-stone-50/50 dark:bg-muted/30">
            <TableRow>
              <TableHead>Variant</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="min-w-44">Barcode</TableHead>
              <TableHead>Price ({currencySymbol})</TableHead>
              <TableHead>Cost ({currencySymbol})</TableHead>
              <TableHead>Low stock</TableHead>
              <TableHead>Stock</TableHead>
              {mode === "edit" ? <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {drafts.map((draft) => (
              <TableRow key={draft.key} className="align-top transition-colors hover:bg-muted/40">
                <TableCell className="font-semibold">{draft.label || "Default"}</TableCell>
                <TableCell><Input aria-label={`SKU for ${draft.label}`} value={draft.sku} className={`${FIELD_INPUT_CLASS} min-w-32 font-mono`} onChange={(event) => setField(draft.key, "sku", event.target.value)} /></TableCell>
                <TableCell>{barcodeCell(draft, `${draft.key}-barcode-d`)}</TableCell>
                <TableCell><Input aria-label={`Price for ${draft.label}`} value={draft.price} className={`${FIELD_INPUT_CLASS} w-28 font-mono`} inputMode="decimal" onChange={(event) => setField(draft.key, "price", event.target.value)} /></TableCell>
                <TableCell><Input aria-label={`Cost for ${draft.label}`} value={draft.cost} className={`${FIELD_INPUT_CLASS} w-28 font-mono`} inputMode="decimal" onChange={(event) => setField(draft.key, "cost", event.target.value)} /></TableCell>
                <TableCell><Input aria-label={`Low-stock level for ${draft.label}`} value={draft.threshold} className={`${FIELD_INPUT_CLASS} w-24 font-mono`} inputMode="numeric" placeholder="Same" onChange={(event) => setField(draft.key, "threshold", event.target.value)} /></TableCell>
                <TableCell className="pt-5 font-mono">{formatStock(draft.stock)}</TableCell>
                {mode === "edit" ? (
                  <TableCell>
                    <Button type="button" variant="ghost" size="icon" disabled={drafts.length < 2} onClick={() => setArchiving(draft)} aria-label={`Remove ${draft.label}`}>
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {drafts.map((draft) => (
          <li key={draft.key} className="flex flex-col gap-3 rounded-2xl p-3 ring-1 ring-border">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 font-semibold">{draft.label || "Default"}</p>
              <div className="flex items-center gap-1">
                <Badge variant="outline">Stock {formatStock(draft.stock)}</Badge>
                {mode === "edit" ? (
                  <Button type="button" variant="ghost" size="icon" disabled={drafts.length < 2} onClick={() => setArchiving(draft)} aria-label={`Remove ${draft.label}`}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={`Price (${currencySymbol})`}>{(id) => <Input id={id} value={draft.price} className={`${FIELD_INPUT_CLASS} font-mono`} inputMode="decimal" onChange={(event) => setField(draft.key, "price", event.target.value)} />}</Field>
              <Field label={`Cost (${currencySymbol})`}>{(id) => <Input id={id} value={draft.cost} className={`${FIELD_INPUT_CLASS} font-mono`} inputMode="decimal" onChange={(event) => setField(draft.key, "cost", event.target.value)} />}</Field>
              <Field label="SKU">{(id) => <Input id={id} value={draft.sku} className={`${FIELD_INPUT_CLASS} font-mono`} onChange={(event) => setField(draft.key, "sku", event.target.value)} />}</Field>
              <Field label="Low stock">{(id) => <Input id={id} value={draft.threshold} className={`${FIELD_INPUT_CLASS} font-mono`} inputMode="numeric" placeholder="Same" onChange={(event) => setField(draft.key, "threshold", event.target.value)} />}</Field>
              <Field label="Barcode" className="col-span-2">{(id) => barcodeCell(draft, id)}</Field>
            </div>
          </li>
        ))}
      </ul>

      {error ? <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p> : null}

      <ConfirmDialog
        open={archiving !== null}
        onOpenChange={(open) => !open && setArchiving(null)}
        title={`Remove ${archiving?.label ?? "this variant"}?`}
        description="It stops showing at the till and in the shop. Its sales history stays. A variant that still has stock cannot be removed."
        confirmLabel="Remove variant"
        pendingLabel="Removing…"
        variant="destructive"
        isPending={isArchiving}
        onConfirm={() => void confirmArchive()}
      />
    </EditorSection>
  );
}
