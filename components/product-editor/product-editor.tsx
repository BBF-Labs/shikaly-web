import { ArrowLeft, Check, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CategoryCombobox } from "@/components/dashboard";
import { EditorSection, Field, FIELD_INPUT_CLASS } from "@/components/product-editor/field";
import { MediaGallery } from "@/components/product-editor/media-gallery";
import { OptionEditor, type MapChoice } from "@/components/product-editor/option-editor";
import { SectionNav } from "@/components/product-editor/section-nav";
import { VariantGrid } from "@/components/product-editor/variant-grid";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { ICategory, IOptionsPreview, IProductWithVariants, ISaveProductOptionsRequest } from "@/interface";
import {
  buildCombinations,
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
  normalizeCategoryName,
  optionsSignature,
  PRESCRIPTION_CLASS_OPTIONS,
  PRODUCT_EDITOR_LIMITS,
  unitChoices,
  validateDetails,
  validateVariantDrafts,
  variantDraftsFromProduct,
  variantsToUpdateRequest,
  isVariantDirty,
  type IOptionDraft,
  type IPendingPhoto,
  type IProductDetailsDraft,
  type IProductEditorActions,
  type IProductEditorCapabilities,
  type IProductEditorPending,
  type IVariantDraft,
  type TPrescriptionClass,
} from "@/lib";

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

function optionDraftsFrom(product?: IProductWithVariants): IOptionDraft[] {
  return (product?.options ?? []).map((option) => ({ name: option.name, values: [...option.values] }));
}

export function ProductEditor({ mode, product, categories, businessType, capabilities, actions, pending, pendingPhotos }: ProductEditorProps) {
  const currency = useBusinessCurrency();
  const exponent = currency.exponent;
  const symbol = currencySymbol(currency.currency);

  const [details, setDetails] = useState<IProductDetailsDraft>(() => (product ? detailsDraftFromProduct(product) : emptyDetailsDraft()));
  const [optionDrafts, setOptionDrafts] = useState<IOptionDraft[]>(() => optionDraftsFrom(product));
  const [variants, setVariants] = useState<IVariantDraft[]>(() =>
    product ? variantDraftsFromProduct(product, exponent) : draftsFromCombinations([], []),
  );
  const [preview, setPreview] = useState<{ data: IOptionsPreview; signature: string } | null>(null);
  const [mapKey, setMapKey] = useState("");
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [variantsError, setVariantsError] = useState<string | null>(null);

  const savedDetails = useMemo(() => (product ? JSON.stringify(detailsDraftFromProduct(product)) : ""), [product]);
  const savedOptions = useMemo(() => (product ? optionsSignature(product.options) : ""), [product]);
  const originals = useMemo(() => (product ? variantDraftsFromProduct(product, exponent) : []), [product, exponent]);
  const savedVariants = useMemo(() => JSON.stringify(originals), [originals]);
  const [seenDetails, setSeenDetails] = useState(savedDetails);
  const [seenOptions, setSeenOptions] = useState(savedOptions);
  const [seenVariants, setSeenVariants] = useState(savedVariants);

  if (product && seenDetails !== savedDetails) {
    setSeenDetails(savedDetails);
    setDetails(detailsDraftFromProduct(product));
  }
  if (product && seenOptions !== savedOptions) {
    setSeenOptions(savedOptions);
    setOptionDrafts(optionDraftsFrom(product));
    setPreview(null);
  }
  if (product && seenVariants !== savedVariants) {
    setSeenVariants(savedVariants);
    setVariants(originals);
  }

  const cleaned = useMemo(() => cleanOptions(optionDrafts), [optionDrafts]);
  const total = countCombinations(cleaned.options);
  const optionsDirty = mode === "edit" && optionsSignature(cleaned.options) !== savedOptions;
  const isPlain = cleaned.options.length === 0 && (mode === "create" || (product?.options.length ?? 0) === 0);
  const firstTime = mode === "edit" && (product?.options.length ?? 0) === 0 && cleaned.options.length > 0 && (product?.variants.length ?? 0) === 1;

  const mapChoices = useMemo<MapChoice[]>(
    () => (firstTime ? buildCombinations(cleaned.options).map((values) => ({ key: combinationKey(values, cleaned.options), label: combinationLabel(values, cleaned.options) })) : []),
    [firstTime, cleaned.options],
  );
  const effectiveMapKey = mapChoices.some((choice) => choice.key === mapKey) ? mapKey : (mapChoices[0]?.key ?? "");

  const optionsRequest = (): ISaveProductOptionsRequest => {
    const request: ISaveProductOptionsRequest = { options: cleaned.options };
    if (firstTime) {
      const chosen = buildCombinations(cleaned.options).find((values) => combinationKey(values, cleaned.options) === effectiveMapKey);
      // The generated spec types `map_default_to` as a list, but the API takes the option name to value map.
      if (chosen) request.map_default_to = chosen as unknown as string[];
    }
    return request;
  };

  const handleOptionsChange = (next: IOptionDraft[]) => {
    setOptionDrafts(next);
    if (mode === "create") {
      const result = cleanOptions(next);
      if (!result.error && countCombinations(result.options) <= PRODUCT_EDITOR_LIMITS.MAX_VARIANTS) {
        setVariants((current) => draftsFromCombinations(result.options, current));
      }
    }
  };

  const previewStale = preview ? preview.signature !== optionsSignature(cleaned.options) : false;

  const handlePreview = async () => {
    try {
      const data = await actions.onPreviewOptions(optionsRequest());
      setPreview({ data, signature: optionsSignature(cleaned.options) });
    } catch {
      setPreview(null);
    }
  };

  const handleSaveOptions = async () => {
    try {
      await actions.onSaveOptions(optionsRequest());
      setPreview(null);
    } catch {
      // The action already showed the reason.
    }
  };

  const handleSaveDetails = async () => {
    const problem = validateDetails(details);
    setDetailsError(problem);
    if (problem) return;
    try {
      await actions.onSaveDetails({ ...detailsToRequest({ ...details, categoryName: normalizeCategoryName(details.categoryName) }, capabilities) });
    } catch {
      // The action already showed the reason.
    }
  };

  const variantProblem = (): string | null => {
    const problem = validateVariantDrafts(variants, exponent);
    if (problem) return problem;
    const missing = variants.find((draft) => draft.price.trim() === "");
    return missing && mode === "create" ? `Set a price${missing.label ? ` for ${missing.label}` : ""}.` : null;
  };

  const handleSaveVariants = async () => {
    const problem = variantProblem();
    setVariantsError(problem);
    if (problem) return;
    try {
      await actions.onSaveVariants(variantsToUpdateRequest(variants, originals, exponent));
    } catch {
      // The action already showed the reason.
    }
  };

  const handleCreate = async () => {
    const detailsProblem = validateDetails(details);
    const problem = detailsProblem ?? cleaned.error ?? (total > PRODUCT_EDITOR_LIMITS.MAX_VARIANTS ? "Too many combinations." : variantProblem());
    setDetailsError(detailsProblem);
    setVariantsError(detailsProblem ? null : problem);
    if (problem) return;
    try {
      await actions.onCreate(
        buildCreateProductRequest({ ...details, categoryName: normalizeCategoryName(details.categoryName) }, cleaned.options, variants, capabilities, exponent),
      );
    } catch {
      // The action already showed the reason.
    }
  };

  const sectionLinks = [
    { id: "details", label: "Details" },
    { id: "options", label: "Options" },
    { id: "variants", label: isPlain ? "Pricing" : "Variants" },
    { id: "photos", label: "Photos" },
  ];
  const [activeSection, setActiveSection] = useState("details");

  useEffect(() => {
    const targets = sectionLinks.map((link) => document.getElementById(link.id)).filter((node): node is HTMLElement => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -60% 0px" },
    );
    targets.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlain, mode]);

  const jumpToSection = (id: string) => {
    setActiveSection(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const variantsDirty = mode === "edit" && variants.some((draft) => isVariantDirty(draft, originals.find((original) => original.key === draft.key)));
  const patchDetails = (changes: Partial<IProductDetailsDraft>) => setDetails((current) => ({ ...current, ...changes }));
  const units = unitChoices(details.unit, capabilities.weightUnits);
  const productVariants = (product?.variants ?? []).map((variant) => ({ id: variant.id, label: variant.label || variant.display_name }));

  return (
    <div className="mx-auto flex w-full flex-col gap-4 pb-28 md:pb-8">
      <div className="flex flex-col gap-3">
        <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={actions.onCancel}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Inventory</span>
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground md:text-3xl">{mode === "create" ? "Add product" : product?.name || "Edit product"}</h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            {mode === "create"
              ? "Add the details, options and prices. You can add photos right after."
              : "Edit details, options, prices and photos. Each section saves on its own."}
          </p>
        </div>
      </div>

      <SectionNav sections={sectionLinks} activeId={activeSection} onSelect={jumpToSection} />

      <EditorSection
        id="details"
        title="Details"
        action={
          mode === "edit" ? (
            <Button type="button" variant="forest" onClick={() => void handleSaveDetails()} disabled={pending.savingDetails}>
              {pending.savingDetails ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
              <span>Save details</span>
            </Button>
          ) : null
        }
      >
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

      <OptionEditor
        options={optionDrafts}
        onChange={handleOptionsChange}
        enabled={capabilities.variants}
        total={total}
        error={cleaned.error}
        mode={mode}
        preview={preview?.data ?? null}
        previewStale={previewStale}
        isPreviewing={pending.previewing}
        isSaving={pending.savingOptions}
        dirty={optionsDirty}
        onPreview={() => void handlePreview()}
        onSave={() => void handleSaveOptions()}
        firstTime={firstTime}
        mapChoices={mapChoices}
        mapKey={effectiveMapKey}
        onMapChange={setMapKey}
      />

      <VariantGrid
        drafts={variants}
        onChange={setVariants}
        isPlain={isPlain}
        mode={mode}
        currencySymbol={symbol}
        canGenerateBarcode={mode === "edit" || isPlain}
        dirty={variantsDirty}
        isSaving={pending.savingVariants}
        error={variantsError}
        onSave={() => void handleSaveVariants()}
        onArchive={actions.onArchiveVariant}
        unsavedOptions={optionsDirty}
      />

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
        <EditorSection id="photos" title="Photos" description="Save the product first, then add photos and link them to colours or variants." >
          <p className="text-sm text-stone dark:text-muted-foreground">You will land on the product page to add photos.</p>
        </EditorSection>
      )}

      {mode === "create" ? (
        <div className="fixed inset-x-0 bottom-0 z-20 flex justify-end gap-2 bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] ring-1 ring-border backdrop-blur md:static md:bg-transparent md:p-0 md:ring-0 md:backdrop-blur-none">
          <Button type="button" variant="outline" onClick={actions.onCancel} disabled={pending.creating}>
            Cancel
          </Button>
          <Button type="button" variant="forest" onClick={() => void handleCreate()} disabled={pending.creating}>
            {pending.creating ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            <span>{pending.creating ? "Adding…" : "Add product"}</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
