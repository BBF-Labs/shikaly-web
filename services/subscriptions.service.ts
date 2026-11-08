import type {
  IApiEnvelope,
  IPublicPricing,
  IDocument,
  IChangePlanRequest,
  ICheckEntitlementSubscriptionParams,
  ICurrentSubscription,
  IPayInvoiceRequest,
  IPlanChangePaymentRequired,
  ISubscriptionChange,
  ISubscriptionAddon,
  ISubscriptionInvoice,
  ISubscriptionPaymentStart,
  ISubscriptionPlan,
  TChangePlanResult,
  TInvoiceStatus,
} from "@/interface";
import {
  classifyChangePlanResponse,
  createAttemptKeys,
  SUBSCRIPTION_ENDPOINTS,
  unwrapArray,
} from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/subscriptions/plans` — lists available billing plans (Flex, Starter, Growth, Scale, Enterprise). */
export async function listSubscriptionPlansRequest(): Promise<
  ISubscriptionPlan[]
> {
  const res = await Axios.get<
    IApiEnvelope<{ plans: ISubscriptionPlan[] } | ISubscriptionPlan[]>
  >(SUBSCRIPTION_ENDPOINTS.plans);
  return unwrapArray(res.data, "plans");
}

/** `GET /v1/subscriptions/plan` — retrieves current active subscription plan and status. */
export async function getCurrentSubscriptionPlanRequest(
  businessId?: string,
): Promise<ICurrentSubscription> {
  const res = await Axios.get<IApiEnvelope<ICurrentSubscription>>(
    SUBSCRIPTION_ENDPOINTS.currentPlan,
    {
      params: businessId ? { business_id: businessId } : undefined,
    },
  );
  return res.data.data;
}

/** `GET /v1/subscriptions/entitlements/check` — validates if a business has entitlement to a feature. */
export async function checkSubscriptionEntitlementRequest(
  params: ICheckEntitlementSubscriptionParams,
): Promise<{ allowed: boolean; reason?: string | null }> {
  const res = await Axios.get<
    IApiEnvelope<{ allowed: boolean; reason?: string | null }>
  >(SUBSCRIPTION_ENDPOINTS.checkEntitlement, { params });
  return res.data.data;
}

const billingAttemptKeys = createAttemptKeys();

async function postIdempotent<T>(
  action: string,
  url: string,
  body: object,
): Promise<{ status: number; code?: string; data: T }> {
  const key = billingAttemptKeys.keyFor(action, { url, body });
  const res = await Axios.post<IApiEnvelope<T>>(url, body, {
    headers: { "Idempotency-Key": key },
  });
  billingAttemptKeys.settle(action, { url, body });
  return { status: res.status, code: res.data.code, data: res.data.data };
}

/** `POST /v1/subscriptions/change-plan` — switches plan; a paid change answers 202 with the invoice to pay. A retry of the same change reuses its Idempotency-Key. */
export async function changeSubscriptionPlanRequest(
  body: IChangePlanRequest,
): Promise<TChangePlanResult> {
  const res = await postIdempotent<
    ISubscriptionChange | IPlanChangePaymentRequired
  >("subscriptions.change_plan", SUBSCRIPTION_ENDPOINTS.changePlan, body);
  return classifyChangePlanResponse({
    httpStatus: res.status,
    code: res.code,
    data: res.data,
  });
}

/** `POST /v1/subscriptions/cancel` — cancels at period end, or immediately when the plan is past due. */
export async function cancelSubscriptionRequest(): Promise<ISubscriptionChange> {
  return (
    await postIdempotent<ISubscriptionChange>(
      "subscriptions.cancel",
      SUBSCRIPTION_ENDPOINTS.cancel,
      {},
    )
  ).data;
}

/** `POST /v1/subscriptions/resume` — reverts a scheduled cancellation. */
export async function resumeSubscriptionRequest(): Promise<ISubscriptionChange> {
  const res = await Axios.post<IApiEnvelope<ISubscriptionChange>>(
    SUBSCRIPTION_ENDPOINTS.resume,
    {},
  );
  return res.data.data;
}

/** `POST /v1/subscriptions/invoices/{invoice}/pay` — starts a card or mobile money charge for an open invoice. */
export async function payInvoiceRequest({
  invoiceId,
  ...details
}: IPayInvoiceRequest): Promise<ISubscriptionPaymentStart> {
  return (
    await postIdempotent<ISubscriptionPaymentStart>(
      `subscriptions.pay_invoice.${invoiceId}`,
      SUBSCRIPTION_ENDPOINTS.payInvoice(invoiceId),
      details,
    )
  ).data;
}

export async function cancelSubscriptionDowngradeRequest(): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(
    SUBSCRIPTION_ENDPOINTS.cancelDowngrade,
    {},
  );
  return res.data.data;
}

/** `GET /v1/subscriptions/invoices` — billing invoices, optionally of one status. */
export async function listSubscriptionInvoicesRequest(
  status?: TInvoiceStatus,
): Promise<ISubscriptionInvoice[]> {
  const res = await Axios.get<
    IApiEnvelope<{ invoices: ISubscriptionInvoice[] } | ISubscriptionInvoice[]>
  >(SUBSCRIPTION_ENDPOINTS.invoices, {
    params: status ? { status } : undefined,
  });
  return unwrapArray(res.data, "invoices");
}

/** `POST /v1/subscriptions/invoices/{invoice}/document` — issues (or reuses) the printable document for an invoice. */
export async function issueInvoiceDocumentRequest(
  invoiceId: string,
): Promise<IDocument> {
  const res = await Axios.post<IApiEnvelope<IDocument>>(
    SUBSCRIPTION_ENDPOINTS.invoiceDocument(invoiceId),
  );
  return res.data.data;
}

/** `GET /v1/subscriptions/pricing` — add-on prices, the annual discount and the payment fees. */
export async function getPublicPricingRequest(): Promise<IPublicPricing> {
  const res = await Axios.get<IApiEnvelope<IPublicPricing>>(
    SUBSCRIPTION_ENDPOINTS.pricing,
  );
  return res.data.data;
}

/** `GET /v1/subscriptions/addons` — what this business can add to its plan, and what it already has. */
export async function listSubscriptionAddonsRequest(): Promise<ISubscriptionAddon[]> {
  const res = await Axios.get<IApiEnvelope<ISubscriptionAddon[]>>(SUBSCRIPTION_ENDPOINTS.addons);
  return res.data.data;
}

/** `POST /v1/subscriptions/addons` — issues the invoice to pay for an add-on. */
export async function purchaseSubscriptionAddonRequest(body: { addon_code: string; quantity: number }): Promise<ISubscriptionInvoice> {
  const res = await postIdempotent<{ invoice: ISubscriptionInvoice }>("subscriptions.purchase_addon", SUBSCRIPTION_ENDPOINTS.addons, body);
  return res.data.invoice;
}
