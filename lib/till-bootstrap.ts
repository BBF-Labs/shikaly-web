import type { IPosProduct, IPosSellable, IShift, ITillProduct, ITillStoredSection, TTillSection } from "@/interface";

export interface ITillSectionMeta {
  section: TTillSection;
  label: string;
}

export const TILL_SECTIONS: readonly ITillSectionMeta[] = [
  { section: "business", label: "Business info" },
  { section: "branch", label: "Branch" },
  { section: "settings_tax", label: "Taxes and settings" },
  { section: "categories", label: "Categories" },
  { section: "products", label: "Product catalogue" },
  { section: "payment_methods", label: "Payment methods" },
  { section: "staff_login", label: "Staff" },
  { section: "open_shift", label: "Current shift" },
];

export type TTillSectionStatus = "waiting" | "loading" | "done" | "failed";

export interface ITillSectionProgress {
  status: TTillSectionStatus;
  page: number;
  lastPage: number | null;
  error: string | null;
}

export type TTillBootstrapProgress = Record<TTillSection, ITillSectionProgress>;

export function initialBootstrapProgress(): TTillBootstrapProgress {
  return Object.fromEntries(
    TILL_SECTIONS.map(({ section }) => [section, { status: "waiting", page: 0, lastPage: null, error: null }]),
  ) as TTillBootstrapProgress;
}

export function isBootstrapComplete(progress: TTillBootstrapProgress): boolean {
  return TILL_SECTIONS.every(({ section }) => progress[section].status === "done");
}

export function describeSectionProgress(meta: ITillSectionMeta, progress: ITillSectionProgress): string {
  if (meta.section !== "products" || progress.status !== "loading" || !progress.lastPage) return meta.label;
  return `${meta.label} (page ${progress.page} of ${progress.lastPage})`;
}

function toTillSellable(product: ITillProduct, variant: ITillProduct["variants"][number]): IPosSellable {
  return {
    variant_id: variant.id,
    product_id: product.id,
    name: product.name,
    label: variant.label ?? "",
    display_name: variant.display_name || product.name,
    sku: variant.sku ?? "",
    barcode: variant.barcode || null,
    category: product.category ?? null,
    unit: product.unit ?? null,
    price_minor: Number(variant.price_minor ?? 0),
    stock_qty: Number(variant.stock_quantity ?? 0),
    image_url: variant.image_url ?? product.image_url ?? null,
    option_values: variant.option_values ?? {},
    is_regulated: !!product.prescription_class && product.prescription_class !== "none",
    is_taxable: false,
    batch: null,
  };
}

export function tillProductToPosProduct(product: ITillProduct): IPosProduct {
  const variants = (product.variants ?? []).map((variant) => toTillSellable(product, variant));
  const prices = variants.map((variant) => variant.price_minor);
  return {
    id: product.id,
    name: product.name,
    category: product.category ?? null,
    unit: product.unit ?? null,
    image_url: product.image_url ?? null,
    options: Array.isArray(product.options) ? product.options : [],
    variants,
    price_min_minor: prices.length > 0 ? Math.min(...prices) : 0,
    price_max_minor: prices.length > 0 ? Math.max(...prices) : 0,
    stock_qty: variants.reduce((sum, variant) => sum + variant.stock_qty, 0),
  };
}

export function openShiftFromSection(section: ITillStoredSection | null): IShift | null {
  const shift = (section?.data as { shift?: IShift | null } | undefined)?.shift;
  if (!shift || typeof shift !== "object" || !shift.id) return null;
  return { ...shift, status: shift.status ?? (shift.closed_at ? "closed" : "open"), summary: shift.summary ?? null };
}

export const LOCAL_SHIFT_PREFIX = "local:";

export function isLocalShiftId(shiftId: string | null | undefined): boolean {
  return !!shiftId && shiftId.startsWith(LOCAL_SHIFT_PREFIX);
}
