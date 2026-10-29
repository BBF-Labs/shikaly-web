import { ArrowLeft, ArrowRight, Check, LoaderCircle, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";

import { CategoryCombobox } from "@/components/dashboard";
import { CombinationPicker } from "@/components/product-editor/combination-picker";
import { EditorSection, Field, FIELD_INPUT_CLASS } from "@/components/product-editor/field";
import { MediaGallery } from "@/components/product-editor/media-gallery";
import { OptionEditor, type MapChoice } from "@/components/product-editor/option-editor";
import { VariantGrid } from "@/components/product-editor/variant-grid";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useUnsavedChangesGuard } from "@/hooks/use-unsaved-changes-guard";
import type { ICategory, IProductOption, IProductWithVariants, ISaveProductOptionsRequest, TVariantOptionValues } from "@/interface";
import {
  buildCreateProductRequest,
  cleanOptions,
  combinationKey,
  combinationLabel,
  countCombinations,
  currencySymbol,
  detailsDraftFromProduct,
  detailsToRequest,
  draftsFromCombinations,
  emptyDetailsDraft,
  isVariantDirty,
  mergeDraftPool,
  migrateSelection,
  normalizeCategoryName,
  optionsSignature,
  PRESCRIPTION_CLASS_OPTIONS,
  PRODUCT_EDITOR_LIMITS,
  selectedCombinations,
  selectionSignature,
  toggleCombinations,
  unitChoices,
  validateDetails,
  validateVariantDrafts,
  variantDraftsFromProduct,
  variantsToUpdateRequest,
  type IOptionDraft,
  type IPendingPhoto,
  type IProductDetailsDraft,
  type IProductEditorActions,
  type IProductEditorCapabilities,
  type IProductEditorPending,
  type IVariantDraft,
  type TPrescriptionClass,
} from "@/lib";
import { cn } from "@/lib/utils";

export interface ProductEditorProps {
  mode: "create" | "edit";
  product?: IProductWithVariants;
  categories: ICategory[];
  businessType?: string | null;
  capabilities: IProductEditorCapabilities;
  actions: IProductEditorActions;
  pending: IProductEditorPending;
  pendingPhotos: IPendingPhoto[];
}

type TEditorTab = "details" | "options" | "pricing" | "photos";

const TAB_ORDER: TEditorTab[] = ["details", "options", "pricing", "photos"];

function optionDraftsFrom(product?: IProductWithVariants): IOptionDraft[] {
  return (product?.options ?? []).map((option) => ({ name: option.name, values: [...option.values] }));
}

function initialSelection(product?: IProductWithVariants): TVariantOptionValues[] | null {
  return product && product.options.length > 0 ? product.variants.map((variant) => variant.option_values) : null;
}

export function ProductEditor({ mode, product, categories, businessType, capabilities, actions, pending, pendingPhotos }: ProductEditorProps) {
  const currency = useBusinessCurrency();
  const exponent = currency.exponent;
  const symbol = currencySymbol(currency.currency);

  const [details, setDetails] = useState<IProductDetailsDraft>(() => (product ? detailsDraftFromProduct(product) : emptyDetailsDraft()));
  const [optionDrafts, setOptionDrafts] = useState<IOptionDraft[]>(() => optionDraftsFrom(product));
  const [validOptions, setValidOptions] = useState<IProductOption[]>(() => product?.options ?? []);
  const [selection, setSelection] = useState<TVariantOptionValues[] | null>(() => initialSelection(product));
  const [pool, setPool] = useState<IVariantDraft[]>(() => (product ? variantDraftsFromProduct(product, exponent) : []));
  const [mapKey, setMapKey] = useState("");
  const [tab, setTab] = useState<TEditorTab>("details");
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [variantsError, setVariantsError] = useState<string | null>(null);

  const savedDetails = useMemo(() => (product ? JSON.stringify(detailsDraftFromProduct(product)) : ""), [product]);
  const savedOptions = useMemo(() => (product ? optionsSignature(product.options) : ""), [product]);
  const originals = useMemo(() => (product ? variantDraftsFromProduct(product, exponent) : []), [product, exponent]);
  const savedVariants = useMemo(() => `${savedOptions}\n${JSON.stringify(originals)}`, [savedOptions, originals]);
  const [seenDetails, setSeenDetails] = useState(savedDetails);
  const [seenVariants, setSeenVariants] = useState(savedVariants);

  const resetDetails = () => {
    if (product) setDetails(detailsDraftFromProduct(product));
    setDetailsError(null);
  };
  const resetVariants = () => {
    setOptionDrafts(optionDraftsFrom(product));
    setValidOptions(product?.options ?? []);
    setSelection(initialSelection(product));
    setPool(originals);
    setVariantsError(null);
  };

  if (product && seenDetails !== savedDetails) {
    setSeenDetails(savedDetails);
    resetDetails();
  }
  if (product && seenVariants !== savedVariants) {
    setSeenVariants(savedVariants);
    resetVariants();
  }

  const cleaned = useMemo(() => cleanOptions(optionDrafts), [optionDrafts]);
  const candidateTotal = countCombinations(cleaned.options);
  const optionsInvalid = cleaned.error !== null || candidateTotal > PRODUCT_EDITOR_LIMITS.MAX_CANDIDATES;
  const combinations = useMemo(() => selectedCombinations(validOptions, selection), [validOptions, selection]);
  const drafts = useMemo(() => draftsFromCombinations(combinations, validOptions, pool), [combinations, validOptions, pool]);
  const isPlain = validOptions.length === 0;

  const savedKeys = useMemo(
    () =>
      product && product.options.length > 0
        ? new Set(migrateSelection(product.variants.map((variant) => variant.option_values), validOptions).map((values) => combinationKey(values, validOptions)))
        : null,
    [product, validOptions],
  );
  const savedSelection = product ? selectionSignature(product.options.length > 0 ? product.variants.map((variant) => variant.option_values) : [{}], product.options) : "";

  const firstTime = mode === "edit" && (product?.options.length ?? 0) === 0 && validOptions.length > 0 && (product?.variants.length ?? 0) === 1;
  const mapChoices = useMemo<MapChoice[]>(
    () => (firstTime ? combinations.map((values) => ({ key: combinationKey(values, validOptions), label: combinationLabel(values, validOptions) })) : []),
    [firstTime, combinations, validOptions],
  );
  const effectiveMapKey = mapChoices.some((choice) => choice.key === mapKey) ? mapKey : (mapChoices[0]?.key ?? "");

  const originalsById = useMemo(() => new Map(originals.map((original) => [original.key, original])), [originals]);
  const detailsDirty = mode === "edit" && JSON.stringify(details) !== savedDetails;
  const optionsDirty =
    mode === "edit" && (optionsSignature(cleaned.options) !== savedOptions || selectionSignature(combinations, validOptions) !== savedSelection);
  const variantsDirty = mode === "edit" && drafts.some((draft) => draft.id !== null && isVariantDirty(draft, originalsById.get(draft.id)));
  const dirty =
    mode === "edit"
      ? detailsDirty || optionsDirty || variantsDirty
      : JSON.stringify(details) !== JSON.stringify(emptyDetailsDraft()) || optionDrafts.length > 0 || pool.length > 0;
  const guard = useUnsavedChangesGuard(dirty && !pending.saving && !pending.creating);

  const handleOptionsChange = (next: IOptionDraft[]) => {
    setOptionDrafts(next);
    const result = cleanOptions(next);
    if (result.error || countCombinations(result.options) > PRODUCT_EDITOR_LIMITS.MAX_CANDIDATES) return;
    if (selection !== null) setSelection(migrateSelection(selection, result.options));
    setValidOptions(result.options);
  };

  const handleToggle = (targets: TVariantOptionValues[], ticked: boolean) =>
    setSelection(toggleCombinations(validOptions, selection, targets, ticked));

  const handleDraftsChange = (next: IVariantDraft[]) => setPool((current) => mergeDraftPool(current, next));

  const optionsRequest = (): ISaveProductOptionsRequest => {
    const request: ISaveProductOptionsRequest = { options: cleaned.options };
    if (cleaned.options.length > 0) request.combinations = combinations;
    if (firstTime) {
      const chosen = combinations.find((values) => combinationKey(values, validOptions) === effectiveMapKey);
      // The generated spec types `map_default_to` as a list, but the API takes the option name to value map.
      if (chosen) request.map_default_to = chosen as unknown as string[];
    }
    return request;
  };

  const optionsProblem = (): string | null => {
    if (optionsInvalid) return cleaned.error ?? "Too many combinations.";
    if (validOptions.length > 0 && combinations.length === 0) return "Tick at least one combination you sell.";
    if (combinations.length > PRODUCT_EDITOR_LIMITS.MAX_VARIANTS) return "Too many combinations.";
    return null;
  };

  const variantProblem = (): string | null => {
    const problem = validateVariantDrafts(drafts, exponent);
    if (problem) return problem;
    const missing = drafts.find((draft) => draft.price.trim() === "");
    return missing && mode === "create" ? `Set a price${missing.label ? ` for ${missing.label}` : ""}.` : null;
  };

  const handleSave = async () => {
    const detailsProblem = detailsDirty ? validateDetails(details) : null;
    setDetailsError(detailsProblem);
    if (detailsProblem) return setTab("details");
    if (optionsDirty && optionsProblem()) return setTab("options");
    const problem = variantProblem();
    setVariantsError(problem);
    if (problem) return setTab("pricing");

    try {
      await actions.onSaveChanges({
        details: detailsDirty ? detailsToRequest({ ...details, categoryName: normalizeCategoryName(details.categoryName) }, capabilities) : null,
        options: optionsDirty ? optionsRequest() : null,
        variants: (saved) => variantsToUpdateRequest(drafts, saved, exponent),
      });
    } catch {
      // The action already showed the reason.
    }
  };

  const handleCreate = async () => {
    const detailsProblem = validateDetails(details);
    setDetailsError(detailsProblem);
    if (detailsProblem) return setTab("details");
    if (optionsProblem()) return setTab("options");
    const problem = variantProblem();
    setVariantsError(problem);
    if (problem) return setTab("pricing");

    try {
      await actions.onCreate(
        buildCreateProductRequest({ ...details, categoryName: normalizeCategoryName(details.categoryName) }, cleaned.options, drafts, capabilities, exponent),
      );
    } catch {
      // The action already showed the reason.
    }
  };

  const discard = () => {
    resetDetails();
    resetVariants();
  };

  const patchDetails = (changes: Partial<IProductDetailsDraft>) => setDetails((current) => ({ ...current, ...changes }));
  const units = unitChoices(details.unit, capabilities.weightUnits);
  const productVariants = (product?.variants ?? []).map((variant) => ({ id: variant.id, label: variant.label || variant.display_name }));

  const tabs: { id: TEditorTab; label: string; dirty: boolean }[] = [
    { id: "details", label: "Details", dirty: detailsDirty },
    { id: "options", label: "Options", dirty: optionsDirty },
    { id: "pricing", label: isPlain ? "Pricing" : "Pricing & stock", dirty: variantsDirty },
    { id: "photos", label: "Photos", dirty: false },
  ];
  const nextTab = TAB_ORDER[TAB_ORDER.indexOf(tab) + 1];

  return (
    <div className="mx-auto flex w-full flex-col gap-4 pb-28 md:pb-8">
      <div className="flex flex-col gap-3">
        <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={() => guard.request(actions.onCancel)}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Inventory</span>
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">{mode === "create" ? "Add product" : product?.name || "Edit product"}</h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            {mode === "create"
              ? "Add the details, options and prices. You can add photos right after."
              : "Edit details, options, prices and photos. Photos save as you add them; everything else saves together."}
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(next) => setTab(next as TEditorTab)} className="gap-4">
        <TabsList aria-label="Product sections" className="no-scrollbar sticky top-0 z-20 -mx-1 gap-1.5 overflow-x-auto bg-(--lp-bg) px-1 py-2">
          {tabs.map((item) => (
            <TabsTrigger
              key={item.id}
              value={item.id}
              className={cn(
                "h-10 shrink-0 gap-2 rounded-full px-4 text-sm font-medium transition-[background-color,transform] duration-150 select-none active:scale-[0.97]",
                "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) data-[active]:bg-(--lp-ink) data-[active]:text-(--lp-bg)",
              )}
            >
              <span>{item.label}</span>
              {item.dirty ? (
                <span className="size-2 rounded-full bg-(--lp-mint,var(--mint))" aria-label="Unsaved changes" role="img" />
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="details">
          <EditorSection id="details" title="Details">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Product name" className="sm:col-span-2">
                {(id) => (
                  <Input id={id} value={details.name} className={FIELD_INPUT_CLASS} placeholder="e.g. iPhone XR" maxLength={255} autoComplete="off" onChange={(event) => patchDetails({ name: event.target.value })} />
                )}
              </Field>
              <Field label="Category">
                {(id) => (
                  <CategoryCombobox
                    id={id}
                    value={details.categoryName}
                    onChange={(value, categoryId) => patchDetails({ categoryName: value, categoryId })}
                    businessType={businessType}
                    existingCategories={categories}
                    size="default"
                    placeholder="Search or enter category…"
                  />
                )}
              </Field>
              <Field label="Sold by">
                {(id) => (
                  <Select value={details.unit} onValueChange={(next) => patchDetails({ unit: next ?? "each" })}>
                    <SelectTrigger id={id} className={FIELD_INPUT_CLASS}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </Field>
              <Field label="Description" className="sm:col-span-2">
                {(id) => (
                  <textarea
                    id={id}
                    value={details.description}
                    rows={3}
                    maxLength={1000}
                    placeholder="What should staff and shoppers know?"
                    className="min-h-24 w-full rounded-2xl border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg,var(--bg)) px-3.5 py-2.5 text-base text-(--lp-ink,var(--ink)) outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-(--lp-muted,var(--muted)) hover:border-(--lp-ink)/60 focus-visible:border-(--lp-ink) focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30"
                    onChange={(event) => patchDetails({ description: event.target.value })}
                  />
                )}
              </Field>
              <Field label="Low-stock alert level" hint="Variants can set their own.">
                {(id) => (
                  <Input id={id} value={details.lowStockThreshold} className={FIELD_INPUT_CLASS} inputMode="numeric" onChange={(event) => patchDetails({ lowStockThreshold: event.target.value })} />
                )}
              </Field>
              {capabilities.prescriptionClasses ? (
                <Field label="Prescription class">
                  {(id) => (
                    <Select
                      value={details.prescriptionClass}
                      items={PRESCRIPTION_CLASS_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
                      onValueChange={(next) => patchDetails({ prescriptionClass: (next ?? "none") as TPrescriptionClass })}
                    >
                      <SelectTrigger id={id} className={FIELD_INPUT_CLASS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRESCRIPTION_CLASS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </Field>
              ) : null}
              <div className="flex flex-col gap-3 sm:col-span-2">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
                  <Checkbox checked={details.isReturnable} onChange={(event) => patchDetails({ isReturnable: event.target.checked })} />
                  <span>Customers can return this product</span>
                </label>
                {details.isReturnable ? (
                  <Field label="Return window (days)" hint="Leave blank to use your store's default." className="sm:max-w-xs">
                    {(id) => (
                      <Input id={id} value={details.returnWindowDays} className={FIELD_INPUT_CLASS} inputMode="numeric" onChange={(event) => patchDetails({ returnWindowDays: event.target.value })} />
                    )}
                  </Field>
                ) : null}
                {capabilities.batchExpiry ? (
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
                    <Checkbox checked={details.tracksBatches} onChange={(event) => patchDetails({ tracksBatches: event.target.checked })} />
                    <span>Track batch numbers and expiry dates</span>
                  </label>
                ) : null}
              </div>
            </div>
            {detailsError ? <p role="alert" className="mt-3 text-sm font-medium text-destructive">{detailsError}</p> : null}
          </EditorSection>
        </TabsContent>

        <TabsContent value="options">
          <OptionEditor
            options={optionDrafts}
            onChange={handleOptionsChange}
            enabled={capabilities.variants}
            total={candidateTotal}
            error={cleaned.error}
            removingAll={mode === "edit" && cleaned.options.length === 0 && (product?.options.length ?? 0) > 0}
            combinations={
              <CombinationPicker
                options={validOptions}
                selected={combinations}
                savedKeys={savedKeys}
                disabled={!capabilities.variants}
                onToggle={handleToggle}
              />
            }
            firstTime={firstTime}
            mapChoices={mapChoices}
            mapKey={effectiveMapKey}
            onMapChange={setMapKey}
          />
        </TabsContent>

        <TabsContent value="pricing">
          <VariantGrid
            drafts={drafts}
            onChange={handleDraftsChange}
            isPlain={isPlain}
            mode={mode}
            currencySymbol={symbol}
            canGenerateBarcode={mode === "edit" || isPlain}
            error={variantsError}
            productName={details.name}
            onGenerateIdentifier={actions.onGenerateIdentifier}
          />
        </TabsContent>

        <TabsContent value="photos">
          {mode === "edit" && product ? (
            <MediaGallery
              media={product.media ?? []}
              options={product.options}
              variants={productVariants}
              pending={pendingPhotos}
              onDismissPending={actions.onDismissPendingPhoto}
              isUploading={pending.uploading}
              isMutating={pending.mutatingPhotos}
              onUpload={actions.onUploadPhotos}
              onUpdate={actions.onUpdatePhoto}
              onReorder={actions.onReorderPhotos}
              onDelete={actions.onDeletePhoto}
            />
          ) : (
            <EditorSection id="photos" title="Photos" description="Save the product first, then add photos and link them to colours or variants.">
              <p className="text-sm text-stone dark:text-muted-foreground">You will land on the product page to add photos.</p>
            </EditorSection>
          )}
        </TabsContent>
      </Tabs>

      {mode === "create" ? (
        <div className="fixed inset-x-0 bottom-0 z-20 flex justify-end gap-2 bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] ring-1 ring-border backdrop-blur md:sticky md:bottom-4 md:rounded-full md:p-2 md:shadow-sm">
          <Button type="button" variant="ghost" onClick={() => guard.request(actions.onCancel)} disabled={pending.creating}>
            Cancel
          </Button>
          {nextTab && nextTab !== "photos" ? (
            <Button type="button" variant="outline" onClick={() => setTab(nextTab)}>
              <span>Next</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
          <Button type="button" variant="forest" onClick={() => void handleCreate()} disabled={pending.creating}>
            {pending.creating ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            <span>{pending.creating ? "Adding…" : "Add product"}</span>
          </Button>
        </div>
      ) : dirty || pending.saving ? (
        <div
          role="region"
          aria-label="Unsaved changes"
          className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] ring-1 ring-border backdrop-blur duration-200 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none md:sticky md:bottom-4 md:rounded-full md:py-2 md:pr-2 md:pl-5 md:shadow-sm"
        >
          <p className="min-w-0 flex-1 text-sm font-semibold" aria-live="polite">
            {pending.saving ? "Saving…" : "Unsaved changes"}
          </p>
          <Button type="button" variant="ghost" onClick={discard} disabled={pending.saving}>
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Discard</span>
          </Button>
          <Button type="button" variant="forest" onClick={() => void handleSave()} disabled={pending.saving}>
            {pending.saving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            <span>Save changes</span>
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={guard.isAsking}
        onOpenChange={(open) => !open && guard.cancel()}
        title="Leave without saving?"
        description="Your changes to this product are not saved yet. Leaving drops them."
        confirmLabel="Leave"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={guard.confirm}
      />
    </div>
  );
}
