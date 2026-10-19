import type {
  IApiEnvelope,
  IChangePlanRequest,
  ICheckEntitlementSubscriptionParams,
  ICurrentSubscription,
  ISubscriptionInvoice,
  ISubscriptionPlan,
} from "@/interface";
import { SUBSCRIPTION_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/subscriptions/plans` — lists available billing plans (Flex, Starter, Growth, Scale, Enterprise). */
export async function listSubscriptionPlansRequest(): Promise<ISubscriptionPlan[]> {
  const res = await Axios.get<IApiEnvelope<{ plans: ISubscriptionPlan[] } | ISubscriptionPlan[]>>(SUBSCRIPTION_ENDPOINTS.plans);
  return unwrapArray(res.data, "plans");
}

/** `GET /v1/subscriptions/plan` — retrieves current active subscription plan and status. */
export async function getCurrentSubscriptionPlanRequest(businessId?: string): Promise<ICurrentSubscription> {
  const res = await Axios.get<IApiEnvelope<ICurrentSubscription>>(SUBSCRIPTION_ENDPOINTS.currentPlan, {
    params: businessId ? { business_id: businessId } : undefined,
  });
  return res.data.data;
}

/** `GET /v1/subscriptions/entitlements/check` — validates if a business has entitlement to a feature. */
export async function checkSubscriptionEntitlementRequest(
  params: ICheckEntitlementSubscriptionParams,
): Promise<{ allowed: boolean; reason?: string | null }> {
  const res = await Axios.get<IApiEnvelope<{ allowed: boolean; reason?: string | null }>>(
    SUBSCRIPTION_ENDPOINTS.checkEntitlement,
    { params },
  );
  return res.data.data;
}

export async function changeSubscriptionPlanRequest(data: IChangePlanRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(SUBSCRIPTION_ENDPOINTS.changePlan, data);
  return res.data.data;
}

export async function cancelSubscriptionDowngradeRequest(businessId?: string): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(
    SUBSCRIPTION_ENDPOINTS.cancelDowngrade,
    businessId ? { business_id: businessId } : {},
  );
  return res.data.data;
}

/** `GET /v1/subscriptions/invoices` — retrieves billing invoices and payment receipts. */
export async function listSubscriptionInvoicesRequest(businessId?: string): Promise<ISubscriptionInvoice[]> {
  const res = await Axios.get<IApiEnvelope<{ invoices: ISubscriptionInvoice[] } | ISubscriptionInvoice[]>>(SUBSCRIPTION_ENDPOINTS.invoices, {
    params: businessId ? { business_id: businessId } : undefined,
  });
  return unwrapArray(res.data, "invoices");
}
