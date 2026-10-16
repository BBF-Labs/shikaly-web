import type {
  IApiEnvelope,
  ICalculateCartRequest,
  ICalculateCartResponse,
  IManagerApproval,
  IManagerApprovalRequest,
  IPosCheckoutRequest,
  IPosHeldCart,
  IPosHoldCartRequest,
  IPosProduct,
  IPosProductQuery,
  IPosReturnRequest,
  IPosReturnResult,
  IPosSale,
  IPosShiftSummary,
  IReceiptSendRequest,
} from "@/interface";
import {
  APPROVAL_ENDPOINTS,
  CATALOGUE_ENDPOINTS,
  PAGINATION,
  POS_SELL_ENDPOINTS,
  RECEIPT_ENDPOINTS,
  unwrapArray,
} from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/products` — the branch's sellable products, optionally searched or filtered. */
export async function listProductsRequest(query: IPosProductQuery = {}): Promise<IPosProduct[]> {
  const res = await Axios.get<IApiEnvelope<IPosProduct[]>>(CATALOGUE_ENDPOINTS.products, {
    params: { ...query, per_page: PAGINATION.MAX_PER_PAGE },
  });
  return unwrapArray<IPosProduct>(res.data);
}

/** `GET /v1/products/barcode/{code}` — the product a scanned barcode belongs to. */
export async function getProductByBarcodeRequest(code: string): Promise<IPosProduct> {
  const res = await Axios.get<IApiEnvelope<IPosProduct>>(CATALOGUE_ENDPOINTS.productByBarcode(code));
  return res.data.data;
}

/** `GET /v1/shifts/current` — the open cash-drawer shift on this till, or null. */
export async function getCurrentShiftRequest(): Promise<IPosShiftSummary | null> {
  const res = await Axios.get<IApiEnvelope<IPosShiftSummary | null>>(POS_SELL_ENDPOINTS.currentShift);
  return res.data.data ?? null;
}

/** `GET /v1/pos/cart/held` — carts parked on this till. */
export async function listHeldCartsRequest(): Promise<IPosHeldCart[]> {
  const res = await Axios.get<IApiEnvelope<IPosHeldCart[]>>(POS_SELL_ENDPOINTS.heldCarts);
  return unwrapArray<IPosHeldCart>(res.data);
}

/** `POST /v1/pos/cart/hold` — parks the current cart under a label. */
export async function holdCartRequest(body: IPosHoldCartRequest): Promise<IPosHeldCart> {
  const res = await Axios.post<IApiEnvelope<IPosHeldCart>>(POS_SELL_ENDPOINTS.holdCart, body);
  return res.data.data;
}

/** `POST /v1/pos/cart/resume` — takes a held cart back off the shelf. */
export async function resumeCartRequest(heldCartId: string): Promise<IPosHeldCart> {
  const res = await Axios.post<IApiEnvelope<IPosHeldCart>>(POS_SELL_ENDPOINTS.resumeCart, {
    held_cart_id: heldCartId,
  });
  return res.data.data;
}

/** `POST /v1/pos/cart` — calculates item prices, discounts, line totals, and taxes for a cart. */
export async function calculateCartRequest(
  body: ICalculateCartRequest,
): Promise<ICalculateCartResponse> {
  const res = await Axios.post<IApiEnvelope<ICalculateCartResponse>>(POS_SELL_ENDPOINTS.cart, body);
  return res.data.data;
}

/** `POST /v1/pos/checkout` — records the sale; the key makes a retried or synced sale land once. */
export async function checkoutRequest({
  body,
  idempotencyKey,
}: {
  body: IPosCheckoutRequest;
  idempotencyKey: string;
}): Promise<IPosSale> {
  const payload = {
    ...body,
    items:
      body.items ??
      body.lines?.map((line) => ({
        product_id: line.product_id,
        quantity: line.quantity,
        unit_price_minor: line.unit_price_minor,
        discount_minor: line.discount_minor,
        tax_rate_bp: 0,
        batch_id: null,
      })),
  };
  const res = await Axios.post<IApiEnvelope<IPosSale>>(POS_SELL_ENDPOINTS.checkout, payload, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return res.data.data;
}

/** `POST /v1/approvals/requests` — a manager's PIN approves an override on the spot. */
export async function requestManagerApprovalRequest(body: IManagerApprovalRequest): Promise<IManagerApproval> {
  const res = await Axios.post<IApiEnvelope<IManagerApproval>>(APPROVAL_ENDPOINTS.requests, body);
  return res.data.data;
}

/** `GET /v1/documents/receipts/{receipt}` — a past sale, by receipt number, for a return. */
export async function getReceiptRequest(receipt: string): Promise<IPosSale> {
  const res = await Axios.get<IApiEnvelope<IPosSale>>(RECEIPT_ENDPOINTS.receipt(receipt));
  return res.data.data;
}

/** `POST /v1/documents/receipts/{receipt}/send` — texts or WhatsApps the receipt from Shikaly. */
export async function sendReceiptRequest({ receipt, ...body }: IReceiptSendRequest): Promise<void> {
  await Axios.post(RECEIPT_ENDPOINTS.send(receipt), body);
}

/** `POST /v1/pos/returns` — refunds lines from a past sale. */
export async function processReturnRequest(body: IPosReturnRequest): Promise<IPosReturnResult> {
  const res = await Axios.post<IApiEnvelope<IPosReturnResult>>(POS_SELL_ENDPOINTS.returns, body);
  return res.data.data;
}
