import type {
  ICreateProductRequest,
  IProductMedia,
  IProductOption,
  IProductWithVariants,
  ISaveProductOptionsRequest,
  IUpdateProductRequest,
  IUpdateVariantsRequest,
  IVariant,
  TGenerateIdentifier,
  TVariantOptionValues,
} from "@/interface";

export const PRODUCT_EDITOR_LIMITS = {
  MAX_OPTIONS: 3,
  MAX_VALUES_PER_OPTION: 50,
  MAX_VARIANTS: 100,
  MAX_CANDIDATES: 1000,
  MAX_PHOTOS: 10,
  MAX_PHOTO_BYTES: 5 * 1024 * 1024,
  PHOTO_TYPES: ["image/jpeg", "image/png", "image/webp"],
  MEDIA_POLL_MS: 3000,
  MEDIA_STALL_MS: 90_000,
} as const;

export const BASE_PRODUCT_UNITS = ["each", "pack", "box", "dozen", "pair"];
export const WEIGHT_PRODUCT_UNITS = ["kg", "g", "litre", "ml", "metre"];

export const PRESCRIPTION_CLASS_OPTIONS = [
  { value: "none", label: "Not regulated" },
  { value: "prescription_only", label: "Prescription only" },
  { value: "controlled", label: "Controlled substance" },
] as const;

export type TPrescriptionClass = (typeof PRESCRIPTION_CLASS_OPTIONS)[number]["value"];

export interface IOptionDraft {
  name: string;
  values: string[];
}

export interface IProductDetailsDraft {
  name: string;
  categoryName: string;
  categoryId: string | undefined;
  unit: string;
  description: string;
  tracksBatches: boolean;
  prescriptionClass: TPrescriptionClass;
  isReturnable: boolean;
  returnWindowDays: string;
  lowStockThreshold: string;
}

export interface IVariantDraft {
  key: string;
  id: string | null;
  label: string;
  optionValues: TVariantOptionValues;
  sku: string;
  barcode: string;
  autoBarcode: boolean;
  price: string;
  cost: string;
  threshold: string;
  stock: number | null;
  isDefault: boolean;
}

export interface IPendingPhoto {
  id: string;
  name: string;
  stalled: boolean;
}

export interface IProductSavePlan {
  details: IUpdateProductRequest | null;
  options: ISaveProductOptionsRequest | null;
  variants: (product: IProductWithVariants) => IUpdateVariantsRequest;
}

export interface IProductEditorActions {
  onCreate: (data: ICreateProductRequest) => Promise<void>;
  onSaveChanges: (plan: IProductSavePlan) => Promise<void>;
  onUploadPhotos: (files: File[]) => Promise<void>;
  onUpdatePhoto: (mediaId: string, data: IMediaLinkPayload & { alt?: string | null; is_primary?: boolean }) => Promise<void>;
  onReorderPhotos: (ids: string[]) => Promise<void>;
  onDeletePhoto: (mediaId: string) => Promise<void>;
  onDismissPendingPhoto: (mediaId: string) => Promise<void>;
  onGenerateIdentifier: TGenerateIdentifier;
  onCancel: () => void;
}

export interface IProductEditorPending {
  creating: boolean;
  saving: boolean;
  uploading: boolean;
  mutatingPhotos: boolean;
}

export interface IProductEditorCapabilities {
  variants: boolean;
  batchExpiry: boolean;
  prescriptionClasses: boolean;
  weightUnits: boolean;
}

export function cleanOptions(drafts: IOptionDraft[]): { options: IProductOption[]; error: string | null } {
  const options: IProductOption[] = [];
  const names = new Set<string>();

  for (const draft of drafts) {
    const name = draft.name.trim();
    const values: string[] = [];
    const seen = new Set<string>();
    for (const raw of draft.values) {
      const value = raw.trim();
      if (value && !seen.has(value.toLowerCase())) {
        seen.add(value.toLowerCase());
        values.push(value);
      }
    }

    if (!name && values.length === 0) continue;
    if (!name || values.length === 0) return { options, error: "Each option needs a name and at least one value." };
    if (names.has(name.toLowerCase())) return { options, error: `"${name}" is listed twice.` };
    if (values.length > PRODUCT_EDITOR_LIMITS.MAX_VALUES_PER_OPTION) {
      return { options, error: `An option can have at most ${PRODUCT_EDITOR_LIMITS.MAX_VALUES_PER_OPTION} values.` };
    }

    names.add(name.toLowerCase());
    options.push({ name, values });
  }

  if (options.length > PRODUCT_EDITOR_LIMITS.MAX_OPTIONS) {
    return { options, error: `A product can have at most ${PRODUCT_EDITOR_LIMITS.MAX_OPTIONS} options.` };
  }

  return { options, error: null };
}

export function countCombinations(options: IProductOption[]): number {
  if (options.length === 0) return 1;
  return options.reduce((total, option) => total * option.values.length, 1);
}

export function buildCombinations(options: IProductOption[]): TVariantOptionValues[] {
  let combinations: TVariantOptionValues[] = [{}];
  for (const option of options) {
    combinations = combinations.flatMap((combination) =>
      option.values.map((value) => ({ ...combination, [option.name]: value })),
    );
  }
  return options.length === 0 ? [{}] : combinations;
}

export function combinationLabel(values: TVariantOptionValues, options: IProductOption[]): string {
  const parts = options.filter((option) => values[option.name] !== undefined).map((option) => values[option.name]);
  return parts.join(" / ");
}

export function combinationKey(values: TVariantOptionValues, options: IProductOption[]): string {
  return options.map((option) => `${option.name.toLowerCase()}=${(values[option.name] ?? "").toLowerCase()}`).join("|");
}

export function optionsSignature(options: IProductOption[]): string {
  return JSON.stringify(options);
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return items;
  const next = items.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function isAmountText(text: string, exponent: number): boolean {
  const value = text.trim();
  if (value === "") return true;
  return exponent === 0 ? /^\d+$/.test(value) : new RegExp(`^\\d+(\\.\\d{0,${exponent}})?$`).test(value);
}

export function parseAmountMinor(text: string, exponent: number): number | null {
  const value = text.trim();
  if (value === "" || !isAmountText(value, exponent)) return null;
  const [whole, fraction = ""] = value.split(".");
  const minor = Number(`${whole}${fraction.padEnd(exponent, "0")}`);
  return Number.isSafeInteger(minor) ? minor : null;
}

export function minorToAmountText(minor: number | null | undefined, exponent: number): string {
  if (minor === null || minor === undefined) return "";
  const digits = String(Math.max(0, Math.trunc(minor))).padStart(exponent + 1, "0");
  if (exponent === 0) return digits;
  return `${digits.slice(0, -exponent)}.${digits.slice(-exponent)}`;
}

export function unitChoices(current: string | null | undefined, weightUnits: boolean): string[] {
  const units = weightUnits ? [...BASE_PRODUCT_UNITS, ...WEIGHT_PRODUCT_UNITS] : [...BASE_PRODUCT_UNITS];
  return current && !units.includes(current) ? [current, ...units] : units;
}

export function emptyDetailsDraft(): IProductDetailsDraft {
  return {
    name: "",
    categoryName: "",
    categoryId: undefined,
    unit: "each",
    description: "",
    tracksBatches: false,
    prescriptionClass: "none",
    isReturnable: true,
    returnWindowDays: "",
    lowStockThreshold: "5",
  };
}

export function detailsDraftFromProduct(product: IProductWithVariants): IProductDetailsDraft {
  const prescription = PRESCRIPTION_CLASS_OPTIONS.find((option) => option.value === product.prescription_class);
  return {
    name: product.name,
    categoryName: product.category_name ?? "",
    categoryId: product.category_id || undefined,
    unit: product.unit || "each",
    description: product.description ?? "",
    tracksBatches: product.tracks_batches,
    prescriptionClass: prescription?.value ?? "none",
    isReturnable: product.is_returnable,
    returnWindowDays: product.return_window_days ? String(product.return_window_days) : "",
    lowStockThreshold: product.low_stock_threshold !== null && product.low_stock_threshold !== undefined ? String(product.low_stock_threshold) : "5",
  };
}

function nonNegativeInt(text: string): number | null {
  const value = text.trim();
  return /^\d+$/.test(value) ? Number(value) : null;
}

export function validateDetails(draft: IProductDetailsDraft): string | null {
  if (!draft.name.trim()) return "Give the product a name.";
  if (draft.lowStockThreshold.trim() !== "" && nonNegativeInt(draft.lowStockThreshold) === null) return "Low-stock level must be a whole number.";
  if (draft.returnWindowDays.trim() !== "") {
    const days = nonNegativeInt(draft.returnWindowDays);
    if (days === null || days > 365) return "Return window must be between 0 and 365 days.";
  }
  return null;
}

export function detailsToRequest(draft: IProductDetailsDraft, capabilities: IProductEditorCapabilities): IUpdateProductRequest {
  return {
    name: draft.name.trim(),
    category_id: draft.categoryId ?? null,
    category_name: draft.categoryName.trim() || null,
    unit: draft.unit,
    description: draft.description.trim() || null,
    tracks_batches: capabilities.batchExpiry ? draft.tracksBatches : undefined,
    prescription_class: capabilities.prescriptionClasses ? draft.prescriptionClass : undefined,
    is_returnable: draft.isReturnable,
    return_window_days: draft.isReturnable ? nonNegativeInt(draft.returnWindowDays) : null,
    low_stock_threshold: nonNegativeInt(draft.lowStockThreshold) ?? 5,
  };
}

export function variantDraftFromVariant(variant: IVariant, options: IProductOption[], exponent: number, fallbackBarcode = ""): IVariantDraft {
  const barcode = variant.barcode ?? fallbackBarcode ?? "";
  return {
    key: variant.id,
    id: variant.id,
    label: variant.label || combinationLabel(variant.option_values, options),
    optionValues: variant.option_values,
    sku: variant.sku ?? "",
    barcode,
    autoBarcode: false,
    price: minorToAmountText(variant.price_minor, exponent),
    cost: minorToAmountText(variant.cost_price_minor, exponent),
    threshold: variant.low_stock_threshold !== null && variant.low_stock_threshold !== undefined ? String(variant.low_stock_threshold) : "",
    stock: variant.stock_qty,
    isDefault: variant.is_default,
  };
}

export function variantDraftsFromProduct(product: IProductWithVariants, exponent: number): IVariantDraft[] {
  const rootBarcode = (product as unknown as { barcode?: string | null })?.barcode ?? "";
  return product.variants.map((variant, index) =>
    variantDraftFromVariant(
      variant,
      product.options,
      exponent,
      index === 0 && !variant.barcode?.trim() ? rootBarcode : "",
    ),
  );
}

function migrateOptionValues(values: TVariantOptionValues, options: IProductOption[]): TVariantOptionValues | null {
  const positional = Object.values(values);
  const migrated: TVariantOptionValues = {};
  for (const [index, option] of options.entries()) {
    const byName = values[option.name];
    const byPosition = byName === undefined ? positional[index] : undefined;
    if (byName !== undefined && option.values.includes(byName)) migrated[option.name] = byName;
    else if (byPosition !== undefined && option.values.includes(byPosition)) migrated[option.name] = byPosition;
    else if (index >= positional.length) migrated[option.name] = option.values[0];
    else return null;
  }
  return migrated;
}

/** Carries ticked combinations over an options edit: renamed options keep their values, a new option takes its first value, a removed value drops the combination. */
export function migrateSelection(selection: TVariantOptionValues[], options: IProductOption[]): TVariantOptionValues[] {
  const seen = new Set<string>();
  const migrated: TVariantOptionValues[] = [];
  for (const values of selection) {
    const next = migrateOptionValues(values, options);
    if (!next) continue;
    const key = combinationKey(next, options);
    if (seen.has(key)) continue;
    seen.add(key);
    migrated.push(next);
  }
  return migrated;
}

/** The ticked combinations in grid order; a null selection means every combination (first setup). */
export function selectedCombinations(options: IProductOption[], selection: TVariantOptionValues[] | null): TVariantOptionValues[] {
  const all = buildCombinations(options);
  if (selection === null || options.length === 0) return all;
  const keys = new Set(selection.map((values) => combinationKey(values, options)));
  return all.filter((values) => keys.has(combinationKey(values, options)));
}

export function toggleCombinations(
  options: IProductOption[],
  selection: TVariantOptionValues[] | null,
  targets: TVariantOptionValues[],
  ticked: boolean,
): TVariantOptionValues[] {
  const keys = new Set(selectedCombinations(options, selection).map((values) => combinationKey(values, options)));
  for (const target of targets) {
    const key = combinationKey(target, options);
    if (ticked) keys.add(key);
    else keys.delete(key);
  }
  return buildCombinations(options).filter((values) => keys.has(combinationKey(values, options)));
}

export function selectionSignature(combinations: TVariantOptionValues[], options: IProductOption[]): string {
  return combinations.map((values) => combinationKey(values, options)).sort().join("\n");
}

/** One draft per ticked combination, reusing what was typed (or saved) for it before so unticking and re-ticking keeps it. */
export function draftsFromCombinations(combinations: TVariantOptionValues[], options: IProductOption[], pool: IVariantDraft[]): IVariantDraft[] {
  const byKey = new Map<string, IVariantDraft>();
  for (const draft of pool) {
    const values = options.length === 0 ? {} : migrateOptionValues(draft.optionValues, options);
    if (!values) continue;
    const key = combinationKey(values, options);
    if (!byKey.has(key)) byKey.set(key, draft);
  }
  const fallback = pool.length > 0 ? pool[0] : null;
  return combinations.map((values, index) => {
    const key = combinationKey(values, options);
    const kept = byKey.get(key);
    const label = combinationLabel(values, options);
    if (kept) return { ...kept, label, optionValues: values, isDefault: kept.id ? kept.isDefault : index === 0 };
    return {
      key: `new:${key || "default"}`,
      id: null,
      label,
      optionValues: values,
      sku: "",
      barcode: "",
      autoBarcode: false,
      price: fallback?.price ?? "",
      cost: fallback?.cost ?? "",
      threshold: "",
      stock: null,
      isDefault: index === 0,
    };
  });
}

/** Folds edited drafts back into the pool by their stable key. */
export function mergeDraftPool(pool: IVariantDraft[], edited: IVariantDraft[]): IVariantDraft[] {
  const byKey = new Map(edited.map((draft) => [draft.key, draft]));
  const merged = pool.map((draft) => byKey.get(draft.key) ?? draft);
  const known = new Set(pool.map((draft) => draft.key));
  return [...merged, ...edited.filter((draft) => !known.has(draft.key))];
}

export function validateVariantDrafts(drafts: IVariantDraft[], exponent: number): string | null {
  for (const draft of drafts) {
    const name = draft.label || "This product";
    if (!isAmountText(draft.price, exponent)) return `${name}: price must be a number with up to ${exponent} decimals.`;
    if (!isAmountText(draft.cost, exponent)) return `${name}: cost must be a number with up to ${exponent} decimals.`;
    if (draft.threshold.trim() !== "" && nonNegativeInt(draft.threshold) === null) return `${name}: low-stock level must be a whole number.`;
  }
  const skus = drafts.map((draft) => draft.sku.trim().toLowerCase()).filter(Boolean);
  if (new Set(skus).size !== skus.length) return "Two variants share the same SKU.";
  return null;
}

export function applyPriceToAll(drafts: IVariantDraft[], price: string): IVariantDraft[] {
  return drafts.map((draft) => ({ ...draft, price }));
}

export function isVariantDirty(draft: IVariantDraft, original: IVariantDraft | undefined): boolean {
  if (!original) return true;
  return (
    draft.sku !== original.sku ||
    draft.barcode !== original.barcode ||
    draft.autoBarcode ||
    draft.price !== original.price ||
    draft.cost !== original.cost ||
    draft.threshold !== original.threshold
  );
}

/** Rows to send for the drafts that differ from the saved product; new combinations are matched to the rows the options save just created. */
export function variantsToUpdateRequest(drafts: IVariantDraft[], product: IProductWithVariants, exponent: number): IUpdateVariantsRequest {
  const byId = new Map(product.variants.map((variant) => [variant.id, variant]));
  const byCombination = new Map(product.variants.map((variant) => [combinationKey(variant.option_values, product.options), variant]));
  const variants: IUpdateVariantsRequest["variants"] = [];

  for (const draft of drafts) {
    const saved = draft.id ? byId.get(draft.id) : byCombination.get(combinationKey(draft.optionValues, product.options));
    if (!saved) continue;
    const original = variantDraftFromVariant(saved, product.options, exponent);
    const compared = draft.id
      ? draft
      : {
          ...draft,
          sku: draft.sku || original.sku,
          barcode: draft.barcode || original.barcode,
          price: draft.price || original.price,
          cost: draft.cost || original.cost,
          threshold: draft.threshold || original.threshold,
        };
    if (!isVariantDirty(compared, original)) continue;
    const row: IUpdateVariantsRequest["variants"][number] = { id: saved.id };
    const price = parseAmountMinor(compared.price, exponent);
    const cost = parseAmountMinor(compared.cost, exponent);
    if (compared.sku.trim()) row.sku = compared.sku.trim();
    if (draft.autoBarcode && !compared.barcode.trim()) row.auto_generate_barcode = true;
    else row.barcode = compared.barcode.trim() || null;
    if (price !== null) row.price_minor = price;
    if (cost !== null) row.cost_price_minor = cost;
    row.low_stock_threshold = nonNegativeInt(compared.threshold);
    variants.push(row);
  }

  return { variants };
}

export function buildCreateProductRequest(
  details: IProductDetailsDraft,
  options: IProductOption[],
  variants: IVariantDraft[],
  capabilities: IProductEditorCapabilities,
  exponent: number,
): ICreateProductRequest {
  const base: ICreateProductRequest = { ...detailsToRequest(details, capabilities), name: details.name.trim() };
  const lowStock = nonNegativeInt(details.lowStockThreshold) ?? 5;

  if (options.length === 0) {
    const single = variants[0];
    return {
      ...base,
      low_stock_threshold: lowStock,
      sku: single?.sku.trim() || undefined,
      barcode: single?.autoBarcode ? undefined : single?.barcode.trim() || undefined,
      auto_generate_barcode: single?.autoBarcode || undefined,
      price_minor: single ? (parseAmountMinor(single.price, exponent) ?? 0) : 0,
      cost_price_minor: single ? (parseAmountMinor(single.cost, exponent) ?? undefined) : undefined,
    };
  }

  // The generated spec types `option_values` as a list, but the API takes the option name to value map.
  const rows = variants.map((draft) => ({
    option_values: draft.optionValues,
    sku: draft.sku.trim() || null,
    barcode: draft.barcode.trim() || null,
    price_minor: parseAmountMinor(draft.price, exponent) ?? 0,
    cost_price_minor: parseAmountMinor(draft.cost, exponent) ?? 0,
    low_stock_threshold: nonNegativeInt(draft.threshold),
  }));

  return {
    ...base,
    low_stock_threshold: lowStock,
    options,
    variants: rows as unknown as ICreateProductRequest["variants"],
  };
}

export interface IPhotoCandidate {
  name: string;
  size: number;
  type: string;
}

export function validateProductPhotos<T extends IPhotoCandidate>(
  files: T[],
  existingCount: number,
): { accepted: T[]; rejected: string[] } {
  const accepted: T[] = [];
  const rejected: string[] = [];
  const room = Math.max(0, PRODUCT_EDITOR_LIMITS.MAX_PHOTOS - existingCount);

  for (const file of files) {
    if (!(PRODUCT_EDITOR_LIMITS.PHOTO_TYPES as readonly string[]).includes(file.type)) {
      rejected.push(`${file.name} is not a JPEG, PNG or WebP photo.`);
    } else if (file.size > PRODUCT_EDITOR_LIMITS.MAX_PHOTO_BYTES) {
      rejected.push(`${file.name} is over 5 MB.`);
    } else if (accepted.length >= room) {
      rejected.push(`${file.name} was skipped: a product can have at most ${PRODUCT_EDITOR_LIMITS.MAX_PHOTOS} photos.`);
    } else {
      accepted.push(file);
    }
  }

  return { accepted, rejected };
}

export interface IMediaLinkPayload {
  variant_id: string | null;
  option_name: string | null;
  option_value: string | null;
}

export type TMediaLink =
  | { kind: "all" }
  | { kind: "option"; name: string; value: string }
  | { kind: "variant"; id: string };

export function mediaLinkOf(media: Pick<IProductMedia, "variant_id" | "option_name" | "option_value">): TMediaLink {
  if (media.variant_id) return { kind: "variant", id: media.variant_id };
  if (media.option_name && media.option_value) return { kind: "option", name: media.option_name, value: media.option_value };
  return { kind: "all" };
}

export function encodeMediaLink(link: TMediaLink): string {
  if (link.kind === "variant") return `variant:${link.id}`;
  if (link.kind === "option") return `option:${encodeURIComponent(link.name)}:${encodeURIComponent(link.value)}`;
  return "all";
}

export function decodeMediaLink(encoded: string): TMediaLink {
  if (encoded.startsWith("variant:")) return { kind: "variant", id: encoded.slice("variant:".length) };
  if (encoded.startsWith("option:")) {
    const [, name = "", value = ""] = encoded.split(":");
    return { kind: "option", name: decodeURIComponent(name), value: decodeURIComponent(value) };
  }
  return { kind: "all" };
}

export function mediaLinkPayload(link: TMediaLink): IMediaLinkPayload {
  if (link.kind === "variant") return { variant_id: link.id, option_name: null, option_value: null };
  if (link.kind === "option") return { variant_id: null, option_name: link.name, option_value: link.value };
  return { variant_id: null, option_name: null, option_value: null };
}

export function describeMediaLink(link: TMediaLink, variants: Pick<IVariant, "id" | "label">[]): string {
  if (link.kind === "variant") return variants.find((variant) => variant.id === link.id)?.label || "One variant";
  if (link.kind === "option") return `${link.name}: ${link.value}`;
  return "All variants";
}

export function sortMedia<T extends Pick<IProductMedia, "position">>(media: T[]): T[] {
  return media.slice().sort((a, b) => a.position - b.position);
}

export function hasProcessingMedia(media: Pick<IProductMedia, "status">[] | undefined): boolean {
  return (media ?? []).some((item) => item.status === "processing");
}

export interface ITrackedUpload {
  id: string;
  name: string;
  addedAt: number;
}

export function pendingPhotos(tracked: ITrackedUpload[], readyIds: Set<string>, now: number): IPendingPhoto[] {
  return tracked
    .filter((upload) => !readyIds.has(upload.id))
    .map((upload) => ({ id: upload.id, name: upload.name, stalled: now - upload.addedAt > PRODUCT_EDITOR_LIMITS.MEDIA_STALL_MS }));
}
