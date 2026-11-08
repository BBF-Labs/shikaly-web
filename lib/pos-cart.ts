import type {
  IPosApprovalStamp,
  IPosCartLine,
  IPosCartState,
  IPosCartTotals,
  IPosCheckoutRequest,
  IPosHeldCart,
  IPosHeldLine,
  IPosHoldCartRequest,
  IPosLinePayload,
  IPosPayment,
  IPosProduct,
  IPosSale,
  IPosSellable,
  TPosDiscount,
  TPosPaymentMethod,
} from "@/interface";

/**
 * The till's cart: a pure reducer plus the money math, all in integer pesewas (never floats). The
 * selling page holds the state with `useReducer`; everything here is unit-tested.
 */

const BPS_PER_WHOLE = 10_000;
const PERCENT_TO_BPS = 100;

export const EMPTY_CART: IPosCartState = { lines: [], cartDiscount: null, discountApproval: null };

/** What a discount takes off `baseMinor`, rounded to the pesewa and never more than the base. */
export function discountAmount(discount: TPosDiscount | null, baseMinor: number): number {
  if (!discount || baseMinor <= 0) return 0;
  const raw =
    discount.type === "percent"
      ? Math.round((baseMinor * Math.min(Math.max(discount.value, 0), 100)) / 100)
      : Math.round(discount.value);
  return Math.min(Math.max(raw, 0), baseMinor);
}

export function lineGross(line: IPosCartLine): number {
  return line.item.price_minor * line.quantity;
}

export function lineDiscount(line: IPosCartLine): number {
  return discountAmount(line.discount, lineGross(line));
}

export function lineTotal(line: IPosCartLine): number {
  return lineGross(line) - lineDiscount(line);
}

/**
 * Subtotal, discounts, tax and total. Prices are tax-inclusive, so `taxMinor` is the share of the
 * taxable lines (after their share of the cart discount) that is tax: `net × rate / (1 + rate)`.
 */
export function computeCartTotals(state: IPosCartState, inclusiveTaxBps = 0): IPosCartTotals {
  let itemCount = 0;
  let grossMinor = 0;
  let lineDiscountMinor = 0;
  let taxableNetMinor = 0;

  for (const line of state.lines) {
    itemCount += line.quantity;
    grossMinor += lineGross(line);
    lineDiscountMinor += lineDiscount(line);
    if (line.item.is_taxable) taxableNetMinor += lineTotal(line);
  }

  const afterLinesMinor = grossMinor - lineDiscountMinor;
  const cartDiscountMinor = discountAmount(state.cartDiscount, afterLinesMinor);
  const discountMinor = lineDiscountMinor + cartDiscountMinor;
  const totalMinor = grossMinor - discountMinor;

  const taxableShareOfCartDiscount =
    afterLinesMinor > 0 ? Math.round((cartDiscountMinor * taxableNetMinor) / afterLinesMinor) : 0;
  const taxableAfterMinor = taxableNetMinor - taxableShareOfCartDiscount;
  const taxMinor =
    inclusiveTaxBps > 0 ? Math.round((taxableAfterMinor * inclusiveTaxBps) / (BPS_PER_WHOLE + inclusiveTaxBps)) : 0;

  return { itemCount, grossMinor, lineDiscountMinor, cartDiscountMinor, discountMinor, totalMinor, taxMinor };
}

/** The discount as basis points of the gross (1000 = 10%), rounded up so a cap is never undercounted. */
export function discountBps(totals: Pick<IPosCartTotals, "discountMinor" | "grossMinor">): number {
  if (totals.grossMinor <= 0) return 0;
  return Math.ceil((totals.discountMinor * BPS_PER_WHOLE) / totals.grossMinor);
}

/** Converts a whole-number percentage to basis points. */
export function percentToBps(percent: number): number {
  return Math.round(percent * PERCENT_TO_BPS);
}

export type TPosCartAction =
  | { type: "add"; item: IPosSellable; lineId: string; override?: IPosApprovalStamp | null }
  | { type: "increment"; lineId: string }
  | { type: "decrement"; lineId: string }
  | { type: "set_quantity"; lineId: string; quantity: number }
  | { type: "remove"; lineId: string }
  | { type: "set_line_discount"; lineId: string; discount: TPosDiscount | null }
  | { type: "set_cart_discount"; discount: TPosDiscount | null }
  | { type: "approve_discount"; approval: IPosApprovalStamp; approvedBps: number }
  | { type: "replace"; state: IPosCartState }
  | { type: "clear" };

const MAX_LINE_QUANTITY = 9999;

function mapLine(state: IPosCartState, lineId: string, update: (line: IPosCartLine) => IPosCartLine): IPosCartState {
  return { ...state, lines: state.lines.map((line) => (line.lineId === lineId ? update(line) : line)) };
}

const clampQuantity = (quantity: number) => Math.min(Math.max(Math.trunc(quantity), 1), MAX_LINE_QUANTITY);

/** The cart reducer. Adding a variant already in the cart (with no override) bumps its quantity. */
export function cartReducer(state: IPosCartState, action: TPosCartAction): IPosCartState {
  switch (action.type) {
    case "add": {
      const existing = !action.override
        ? state.lines.find((line) => line.item.variant_id === action.item.variant_id && !line.override)
        : undefined;
      if (existing) {
        return mapLine(state, existing.lineId, (line) => ({ ...line, quantity: clampQuantity(line.quantity + 1) }));
      }
      const line: IPosCartLine = {
        lineId: action.lineId,
        item: action.item,
        quantity: 1,
        discount: null,
        override: action.override ?? null,
      };
      return { ...state, lines: [...state.lines, line] };
    }
    case "increment":
      return mapLine(state, action.lineId, (line) => ({ ...line, quantity: clampQuantity(line.quantity + 1) }));
    case "decrement":
      return mapLine(state, action.lineId, (line) => ({ ...line, quantity: clampQuantity(line.quantity - 1) }));
    case "set_quantity":
      return mapLine(state, action.lineId, (line) => ({ ...line, quantity: clampQuantity(action.quantity) }));
    case "remove": {
      const lines = state.lines.filter((line) => line.lineId !== action.lineId);
      return lines.length === 0 ? EMPTY_CART : { ...state, lines };
    }
    case "set_line_discount":
      return mapLine(state, action.lineId, (line) => ({ ...line, discount: action.discount }));
    case "set_cart_discount":
      return { ...state, cartDiscount: action.discount };
    case "approve_discount":
      return { ...state, discountApproval: { ...action.approval, approvedBps: action.approvedBps } };
    case "replace":
      return action.state;
    case "clear":
      return EMPTY_CART;
  }
}

/** The lines as checkout takes them. */
export function toLinePayloads(state: IPosCartState): IPosLinePayload[] {
  return state.lines.map((line) => ({
    variant_id: line.item.variant_id,
    display_name: line.item.display_name,
    quantity: line.quantity,
    unit_price_minor: line.item.price_minor,
    discount_minor: lineDiscount(line),
    override_ticket: line.override?.ticket ?? null,
  }));
}

/** The body that holds this cart under `label` or `reason`. */
export function toHoldRequest(
  state: IPosCartState,
  labelOrReason: string,
  totals: IPosCartTotals,
  reason?: string,
): IPosHoldCartRequest {
  const finalReason = reason ?? (labelOrReason || undefined);
  return {
    label: labelOrReason || finalReason,
    reason: finalReason,
    lines: toLinePayloads(state).map((payload, index) => ({ ...payload, discount: state.lines[index].discount })),
    cart_discount: state.cartDiscount,
    total_minor: totals.totalMinor,
  };
}

/**
 * A held cart back as cart state. Prices come from today's catalogue when the variant is still
 * there; override tickets are single-use and per-sale, so overrides and approvals don't carry over.
 */
export function fromHeldCart(
  held: Pick<IPosHeldCart, "lines" | "cart_discount">,
  catalogue: IPosSellable[],
  makeLineId: () => string,
): IPosCartState {
  const byId = new Map(catalogue.map((item) => [item.variant_id, item]));
  const lines: IPosCartLine[] = (held.lines ?? []).map((line: IPosHeldLine) => ({
    lineId: makeLineId(),
    item: byId.get(line.variant_id) ?? soldItem(line),
    quantity: clampQuantity(line.quantity),
    discount: line.discount ?? (line.discount_minor ? { type: "amount", value: line.discount_minor } : null),
    override: null,
  }));
  return { lines, cartDiscount: held.cart_discount ?? null, discountApproval: null };
}

/** A variant rebuilt from a sold or held line, for when today's catalogue no longer lists it. */
export function soldItem(line: Pick<IPosHeldLine, "product_id" | "variant_id" | "display_name" | "sku" | "unit_price_minor">): IPosSellable {
  return {
    variant_id: line.variant_id,
    product_id: line.product_id,
    name: line.display_name || "Item",
    label: "",
    display_name: line.display_name || "Item",
    sku: line.sku ?? "",
    barcode: null,
    category: null,
    unit: null,
    price_minor: line.unit_price_minor ?? 0,
    stock_qty: 0,
    image_url: null,
    option_values: {},
    is_regulated: false,
    is_taxable: false,
    batch: null,
  };
}

/** The catalogue's categories, alphabetically, once each. */
export function catalogueCategories(products: IPosProduct[]): string[] {
  return [...new Set(products.map((product) => product.category).filter((category): category is string => !!category))].sort();
}

/**
 * Products matching a typed search within a category (`null` for all): name and option words in any
 * order, or an exact SKU / barcode of one of its variants. Products whose name starts with the term
 * come first.
 */
export function searchCatalogue(products: IPosProduct[], term: string, category: string | null): IPosProduct[] {
  const inCategory = category ? products.filter((product) => product.category === category) : products;
  const typed = term.trim();
  const needle = typed.toLowerCase();
  if (!needle) return inCategory;
  const words = needle.split(/\s+/);
  const matches = inCategory.filter((product) => {
    const haystack = `${product.name} ${product.variants.map((variant) => variant.label).join(" ")}`.toLowerCase();
    return (
      product.variants.some((variant) => variant.sku.toLowerCase() === needle || variant.barcode === typed) ||
      words.every((word) => haystack.includes(word))
    );
  });
  const startsWith = (product: IPosProduct) => (product.name.toLowerCase().startsWith(needle) ? 0 : 1);
  return matches.sort((a, b) => startsWith(a) - startsWith(b));
}

/** The temporary receipt number of a sale rung up offline, until the server numbers it. */
export function offlineReceiptNumber(idempotencyKey: string): string {
  return `OFFLINE-${idempotencyKey.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

/**
 * The receipt shown for a sale rung up offline, built from the same request that will be synced.
 * It has no public link until the sale reaches the server.
 */
export function buildOfflineSale({
  request,
  state,
  totals,
  idempotencyKey,
  meta,
  recordedAt,
}: {
  request: IPosCheckoutRequest;
  state: IPosCartState;
  totals: IPosCartTotals;
  idempotencyKey: string;
  meta: Pick<IPosSale, "business_name" | "branch_name" | "cashier_name">;
  recordedAt: string;
}): IPosSale {
  const receiptNumber = offlineReceiptNumber(idempotencyKey);
  const paidMinor = request.payments.reduce((sum, payment) => sum + payment.amount_minor, 0);
  const tenderedMinor = request.payments.reduce((sum, payment) => sum + (payment.tendered_minor ?? payment.amount_minor), 0);
  return {
    id: idempotencyKey,
    order_number: receiptNumber,
    receipt_id: idempotencyKey,
    receipt_number: receiptNumber,
    receipt_url: null,
    status: "queued",
    ...meta,
    lines: state.lines.map((line) => ({
      id: line.lineId,
      product_id: line.item.product_id,
      variant_id: line.item.variant_id,
      display_name: line.item.display_name,
      sku: line.item.sku,
      quantity: line.quantity,
      unit_price_minor: line.item.price_minor,
      discount_minor: lineDiscount(line),
      total_minor: lineTotal(line),
      refunded_qty: 0,
    })),
    subtotal_minor: totals.grossMinor,
    discount_minor: totals.discountMinor,
    tax_minor: totals.taxMinor,
    total_minor: totals.totalMinor,
    paid_minor: paidMinor,
    change_minor: changeDue(totals.totalMinor, tenderedMinor),
    payments: request.payments,
    created_at: recordedAt,
  };
}

/** What refunding `quantity` of a receipt line pays back: its share of the line's discounted total. */
export function refundLineAmount(line: { total_minor: number; quantity: number }, quantity: number): number {
  if (line.quantity <= 0 || quantity <= 0) return 0;
  return Math.round((line.total_minor * Math.min(quantity, line.quantity)) / line.quantity);
}

/** Change to hand back; 0 until the tender covers the total. */
export function changeDue(totalMinor: number, tenderedMinor: number): number {
  return Math.max(0, tenderedMinor - totalMinor);
}

/**
 * Banknote sizes in whole units of the currency. No API publishes denominations yet, so the
 * 1/2/5/10/20/50/100/200 ladder (the cedi set) is used for every currency.
 */
const NOTE_SIZES_MAJOR = [1, 2, 5, 10, 20, 50, 100, 200];
const MAX_QUICK_AMOUNTS = 4;
const DEFAULT_EXPONENT = 2;

/**
 * One-tap tender amounts: the exact total, then the next amounts a customer is likely to hand over
 * (the total rounded up to each note size), smallest first.
 */
export function quickTenderAmounts(totalMinor: number, exponent: number = DEFAULT_EXPONENT): number[] {
  if (totalMinor <= 0) return [];
  const amounts = new Set<number>([totalMinor]);
  for (const size of NOTE_SIZES_MAJOR) {
    const note = size * 10 ** exponent;
    const rounded = Math.ceil(totalMinor / note) * note;
    if (rounded > totalMinor) amounts.add(rounded);
  }
  return [...amounts].sort((a, b) => a - b).slice(0, MAX_QUICK_AMOUNTS);
}

/**
 * A keypad press on a minor-unit amount, till-style: digits shift in from the right, so "5", "0", "0",
 * "0" reads 50.00 at two decimals and "00" adds two zeros at once. `backspace` drops the last digit.
 */
export function pressAmountKey(currentMinor: number, key: string, maxMinor = 99_999_999): number {
  if (key === "backspace") return Math.floor(currentMinor / 10);
  if (key === "clear") return 0;
  if (!/^\d{1,2}$/.test(key)) return currentMinor;
  const next = currentMinor * 10 ** key.length + Number(key);
  return next > maxMinor ? currentMinor : next;
}

/** Parses a decimal string (e.g. "100.4", "50", "0.5") into minor units (10040, 5000, 50 at two decimals). */
export function parseAmountToMinor(input: string, exponent: number = DEFAULT_EXPONENT): number {
  if (!input || input === ".") return 0;
  const [whole, fraction = ""] = input.split(".");
  const major = parseInt(whole || "0", 10) || 0;
  if (exponent === 0) return major;
  const minor = parseInt(fraction.slice(0, exponent).padEnd(exponent, "0"), 10) || 0;
  return major * 10 ** exponent + minor;
}

/** Formats minor units into a clean input string without a currency symbol, e.g. 10000 -> "100", 10040 -> "100.4". */
export function minorToAmountString(minor: number, exponent: number = DEFAULT_EXPONENT): string {
  if (minor <= 0) return "";
  const unit = 10 ** exponent;
  const major = Math.floor(minor / unit);
  const fraction = minor % unit;
  if (fraction === 0) return String(major);
  return `${major}.${String(fraction).padStart(exponent, "0").replace(/0+$/, "")}`;
}

/**
 * Appends or edits a decimal input string with direct digit/dot keypad presses.
 * Allows entering numbers like "100.4" directly without progressive shift.
 */
export function appendAmountKey(
  current: string,
  key: string,
  exponent: number = DEFAULT_EXPONENT,
  maxMajor = 999_999,
): string {
  if (key === "clear") return "";
  if (key === "backspace") return current.slice(0, -1);
  if (key === "." || key === ",") {
    if (exponent === 0) return current;
    if (!current) return "0.";
    if (current.includes(".")) return current;
    return `${current}.`;
  }
  if (key === "00") {
    if (!current || current === "0") return "0";
    if (current.includes(".")) {
      const dec = current.split(".")[1] ?? "";
      const room = exponent - dec.length;
      return room <= 0 ? current : `${current}${"0".repeat(room)}`;
    }
    return Number(`${current}00`) > maxMajor ? current : `${current}00`;
  }
  if (/^\d$/.test(key)) {
    if (current === "0") return key;
    if (current.includes(".")) {
      const dec = current.split(".")[1] ?? "";
      return dec.length >= exponent ? current : `${current}${key}`;
    }
    return Number(`${current}${key}`) > maxMajor ? current : `${current}${key}`;
  }
  return current;
}

export function normalizePaymentMethod(
  method: TPosPaymentMethod,
): "cash" | "mobile_money_manual" | "paystack_card" | "paystack_mobile_money" {
  if (method === "momo" || method === "mobile_money_manual") return "mobile_money_manual";
  if (method === "card" || method === "paystack_card") return "paystack_card";
  if (method === "paystack_mobile_money") return "paystack_mobile_money";
  return "cash";
}

export interface ISplitTenderTotals {
  paidMinor: number;
  remainingMinor: number;
  totalTenderedMinor: number;
  changeDue: number;
  isFullyPaid: boolean;
}

export function calculateSplitTenderTotals(
  payments: IPosPayment[],
  totalMinor: number,
): ISplitTenderTotals {
  const paidMinor = payments.reduce((sum, p) => sum + p.amount_minor, 0);
  const totalTenderedMinor = payments.reduce(
    (sum, p) => sum + (p.tendered_minor && p.tendered_minor > p.amount_minor ? p.tendered_minor : p.amount_minor),
    0,
  );
  const remainingMinor = Math.max(0, totalMinor - paidMinor);
  const changeDue = Math.max(0, totalTenderedMinor - totalMinor);
  const isFullyPaid = paidMinor >= totalMinor;

  return {
    paidMinor,
    remainingMinor,
    totalTenderedMinor,
    changeDue,
    isFullyPaid,
  };
}
