import type {
  IListProductsParams,
  IManualClaim,
  IThermalRefundReceipt,
  IThermalSalesReceipt,
  IApiEnvelope,
  TReceiptChannel,
  ICalculateCartRequest,
  ICalculateCartResponse,
  IManagerApproval,
  IManagerApprovalRequest,
  IPosCheckoutRequest,
  IPosHeldCart,
  IPosHoldCartRequest,
  IPosOrder,
  IListOrdersParams,
  IPosBarcodeMatch,
  IPosProduct,
  IProductWithVariants,
  IPosReturnRequest,
  IPosReturnResult,
  IPosPaymentLink,
  IPosSale,
  IPosShiftSummary,
  TPosCancelPaymentResult,
  TPosCheckoutResult,
  IReceiptSendRequest,
  IPage,
} from "@/interface";
import {
  API_ERROR_CODES,
  APPROVAL_ENDPOINTS,
  CATALOGUE_ENDPOINTS,
  classifyCancelResponse,
  classifyCheckoutResponse,
  createAttemptKeys,
  toCheckoutPayload,
  toPosProduct,
  getErrorCode,
  getErrorStatus,
  normalizePaymentMethod,
  PAGINATION,
  POS_SELL_ENDPOINTS,
  RECEIPT_ENDPOINTS,
  unwrapArray,
  unwrapPage,
} from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/products` — the branch's sellable products with their variants, optionally searched or filtered. */
export async function listProductsRequest(
  query: IListProductsParams = {},
): Promise<IPosProduct[]> {
  const res = await Axios.get<IApiEnvelope<IProductWithVariants[]>>(
    CATALOGUE_ENDPOINTS.products,
    {
      params: { ...query, per_page: PAGINATION.MAX_PER_PAGE },
    },
  );
  return unwrapArray<IProductWithVariants>(res.data).map(toPosProduct);
}

/** `GET /v1/products/barcode/{code}` — the product a scanned barcode belongs to, and the variant that was scanned. */
export async function getProductByBarcodeRequest(
  code: string,
): Promise<IPosBarcodeMatch> {
  const res = await Axios.get<IApiEnvelope<IProductWithVariants>>(
    CATALOGUE_ENDPOINTS.productByBarcode(code),
  );
  const product = toPosProduct(res.data.data);
  const variant =
    product.variants.find((candidate) => candidate.variant_id === res.data.data.matched_variant_id) ??
    product.variants.find((candidate) => candidate.barcode === code) ??
    product.variants[0];
  return { product, variant };
}

/** `GET /v1/shifts/current` — the open cash-drawer shift on this till, or null when none is open. */
export async function getCurrentShiftRequest(
  deviceId?: string | null,
): Promise<IPosShiftSummary | null> {
  try {
    const res = await Axios.get<IApiEnvelope<Record<string, unknown> | null>>(
      POS_SELL_ENDPOINTS.currentShift,
      {
        params: deviceId ? { device_id: deviceId } : undefined,
      },
    );
    const data = res.data?.data;
    if (!data) return null;
    return {
      id: String(data.id),
      status: (data.status ?? (data.closed_at ? "closed" : "open")) as
        "open" | "closed",
      branch_id: data.branch_id ? String(data.branch_id) : null,
      cashier_name: String(data.cashier_name ?? ""),
      opened_at: String(data.opened_at),
      opening_cash_minor: Number(data.opening_cash_minor ?? 0),
      sales_count: Number(data.sales_count ?? data.orders_count ?? 0),
      cash_sales_minor: Number(data.cash_sales_minor ?? 0),
    };
  } catch (error) {
    if (
      getErrorStatus(error) === 404 ||
      getErrorCode(error) === API_ERROR_CODES.NO_ACTIVE_SHIFT
    ) {
      return null;
    }
    throw error;
  }
}

/** `GET /v1/pos/cart/held` — carts parked on this till. */
export async function listHeldCartsRequest(): Promise<IPosHeldCart[]> {
  const res = await Axios.get<IApiEnvelope<IPosHeldCart[]>>(
    POS_SELL_ENDPOINTS.heldCarts,
  );
  return unwrapArray<IPosHeldCart>(res.data);
}

/** `POST /v1/pos/cart/hold` — parks the current cart under a label. */
export async function holdCartRequest(
  body: IPosHoldCartRequest,
): Promise<IPosHeldCart> {
  const payload = {
    ...body,
    items:
      body.items ??
      body.lines?.map((line) => ({
        variant_id: line.variant_id,
        quantity: line.quantity,
        unit_price_minor: line.unit_price_minor,
        discount_minor: line.discount_minor,
        tax_rate_bp: 0,
        batch_id: null,
      })),
  };
  const res = await Axios.post<IApiEnvelope<IPosHeldCart>>(
    POS_SELL_ENDPOINTS.holdCart,
    payload,
  );
  return res.data.data;
}

export async function resumeCartRequest(
  heldCartId: string,
): Promise<IPosHeldCart> {
  const res = await Axios.post<IApiEnvelope<IPosHeldCart>>(
    POS_SELL_ENDPOINTS.resumeCart,
    {
      order_id: heldCartId,
      held_cart_id: heldCartId,
    },
  );
  return res.data.data;
}

export async function calculateCartRequest(
  body: ICalculateCartRequest,
): Promise<ICalculateCartResponse> {
  const res = await Axios.post<IApiEnvelope<ICalculateCartResponse>>(
    POS_SELL_ENDPOINTS.cart,
    body,
  );
  return res.data.data;
}

export async function checkoutRequest({
  body,
  idempotencyKey,
}: {
  body: IPosCheckoutRequest;
  idempotencyKey: string;
}): Promise<TPosCheckoutResult> {
  const payload = toCheckoutPayload(
    body,
    body.operation_id ??
      (typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : idempotencyKey),
  );
  const res = await Axios.post<IApiEnvelope<IPosSale>>(
    POS_SELL_ENDPOINTS.checkout,
    payload,
    {
      headers: { "Idempotency-Key": idempotencyKey },
    },
  );
  return classifyCheckoutResponse({
    httpStatus: res.status,
    code: res.data.code,
    data: res.data.data,
  });
}

/** `POST /v1/pos/orders/{order}/payment-link` — a link the customer pays from; optionally texted to them. */
export async function issuePaymentLinkRequest({
  orderId,
  sendSmsTo,
  sendEmailTo,
  amountMinor,
  idempotencyKey,
}: {
  orderId: string;
  sendSmsTo?: string | null;
  sendEmailTo?: string | null;
  amountMinor?: number | null;
  idempotencyKey: string;
}): Promise<IPosPaymentLink> {
  const res = await Axios.post<IApiEnvelope<IPosPaymentLink>>(
    POS_SELL_ENDPOINTS.paymentLink(orderId),
    {
      ...(sendSmsTo ? { send_sms_to: sendSmsTo } : {}),
      ...(sendEmailTo ? { send_email_to: sendEmailTo } : {}),
      ...(amountMinor ? { amount_minor: amountMinor } : {}),
    },
    { headers: { "Idempotency-Key": idempotencyKey } },
  );
  return res.data.data;
}

export async function getOrderRequest(orderId: string): Promise<IPosSale> {
  const res = await Axios.get<IApiEnvelope<IPosSale>>(
    POS_SELL_ENDPOINTS.order(orderId),
  );
  return res.data.data;
}

export async function cancelPaymentRequest(
  orderId: string,
): Promise<TPosCancelPaymentResult> {
  const res = await Axios.post<IApiEnvelope<IPosSale>>(
    POS_SELL_ENDPOINTS.cancelPayment(orderId),
  );
  return classifyCancelResponse({ code: res.data.code, data: res.data.data });
}

/** `POST /v1/approvals/requests` — a manager's PIN approves an override on the spot. */
export async function requestManagerApprovalRequest(
  body: IManagerApprovalRequest,
): Promise<IManagerApproval> {
  const res = await Axios.post<IApiEnvelope<IManagerApproval>>(
    APPROVAL_ENDPOINTS.requests,
    body,
  );
  return res.data.data;
}

/** `GET /v1/documents/receipts/{receipt}` — a past sale, by receipt number, for a return. */
export async function getReceiptRequest(receipt: string): Promise<IPosSale> {
  const res = await Axios.get<IApiEnvelope<IPosSale>>(
    RECEIPT_ENDPOINTS.receipt(receipt),
  );
  return res.data.data;
}

/** `POST /v1/documents/receipts/{receipt}/send` — texts or WhatsApps the receipt from Shikaly. */
export async function sendReceiptRequest({
  receipt,
  ...body
}: IReceiptSendRequest): Promise<{ download_url?: string }> {
  const res = await Axios.post<IApiEnvelope<{ download_url?: string }>>(
    RECEIPT_ENDPOINTS.send(receipt),
    body,
  );
  return res.data.data ?? {};
}

/** `GET /v1/documents/channels` — the channels the backend allows for sharing a receipt. */
export async function getReceiptChannelsRequest(): Promise<TReceiptChannel[]> {
  const res = await Axios.get<IApiEnvelope<{ channels: TReceiptChannel[] }>>(
    RECEIPT_ENDPOINTS.channels,
  );
  return res.data.data.channels;
}

/** `GET /v1/documents/receipts/{receipt}/pdf` — downloads or streams the printable PDF of a receipt. */
export async function getReceiptPdfRequest(receipt: string): Promise<Blob> {
  const res = await Axios.get(RECEIPT_ENDPOINTS.pdf(receipt), {
    responseType: "blob",
  });
  return res.data;
}

const RECEIPT_PDF_ATTEMPTS = 20;
const RECEIPT_PDF_DELAY_MS = 1500;

/** `GET /v1/documents/receipts/{receipt}/pdf` — waits while the backend is still producing the file (it answers 202 until then). */
export async function waitForReceiptPdf(receipt: string): Promise<Blob> {
  for (let attempt = 0; attempt < RECEIPT_PDF_ATTEMPTS; attempt += 1) {
    const res = await Axios.get<Blob>(RECEIPT_ENDPOINTS.pdf(receipt), {
      responseType: "blob",
      validateStatus: (status) => status === 200 || status === 202,
    });
    if (res.status === 200 && res.data.type.includes("pdf")) return res.data;
    await new Promise((resolve) => setTimeout(resolve, RECEIPT_PDF_DELAY_MS));
  }
  throw new Error("The receipt is still being prepared. Try again in a moment.");
}

const returnAttemptKeys = createAttemptKeys();

/** `POST /v1/pos/returns` — refunds lines from a past sale. A retry of the same return reuses its Idempotency-Key. */
export async function processReturnRequest(
  body: IPosReturnRequest,
): Promise<IPosReturnResult> {
  const key = returnAttemptKeys.keyFor("pos.return", body);
  const res = await Axios.post<IApiEnvelope<IPosReturnResult>>(
    POS_SELL_ENDPOINTS.returns,
    { ...body, operation_id: key },
    { headers: { "Idempotency-Key": key } },
  );
  returnAttemptKeys.settle("pos.return", body);
  return res.data.data;
}

export async function listOrdersRequest(
  params: IListOrdersParams = {},
): Promise<IPosOrder[]> {
  const res = await Axios.get<IApiEnvelope<IPosOrder[]>>(
    POS_SELL_ENDPOINTS.orders,
    {
      params,
    },
  );
  return unwrapArray<IPosOrder>(res.data);
}

export async function listOrdersPageRequest(
  params: IListOrdersParams = {},
): Promise<IPage<IPosOrder>> {
  const res = await Axios.get<IApiEnvelope<IPosOrder[]>>(
    POS_SELL_ENDPOINTS.orders,
    {
      params,
    },
  );
  return unwrapPage<IPosOrder>(res.data);
}

/** `GET /v1/documents/receipts/{receipt}` — the backend's thermal template data (business details, tax lines, payment) for a receipt. */
export async function getReceiptThermalRequest(
  receipt: string,
): Promise<IThermalSalesReceipt | null> {
  const res = await Axios.get<IApiEnvelope<{ thermal?: IThermalSalesReceipt }>>(
    RECEIPT_ENDPOINTS.receipt(receipt),
  );
  return res.data.data?.thermal ?? null;
}

/** `GET /v1/documents/receipts/{id}` for a refund receipt — the backend's thermal refund template data. */
export async function getRefundThermalRequest(
  documentId: string,
): Promise<IThermalRefundReceipt | null> {
  const res = await Axios.get<
    IApiEnvelope<{ thermal?: IThermalRefundReceipt }>
  >(RECEIPT_ENDPOINTS.receipt(documentId));
  return res.data.data?.thermal ?? null;
}

/** `GET /v1/pos/orders/{order}/manual-claims` — customers who say they paid by their own MoMo. */
export async function listManualClaimsRequest(orderId: string): Promise<IManualClaim[]> {
  const res = await Axios.get<IApiEnvelope<IManualClaim[]>>(POS_SELL_ENDPOINTS.manualClaims(orderId));
  return res.data.data;
}

export async function confirmManualClaimRequest({ orderId, claimId, reference }: { orderId: string; claimId: string; reference: string }): Promise<void> {
  await Axios.post(`${POS_SELL_ENDPOINTS.manualClaims(orderId)}/${encodeURIComponent(claimId)}/confirm`, { reference });
}

export async function dismissManualClaimRequest({ orderId, claimId }: { orderId: string; claimId: string }): Promise<void> {
  await Axios.post(`${POS_SELL_ENDPOINTS.manualClaims(orderId)}/${encodeURIComponent(claimId)}/dismiss`);
}
