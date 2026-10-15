import type { IApiEnvelope, IBranch, IBusinessMembership, IStoreSetupRequest } from "@/interface";
import { TENANCY_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/businesses` — the businesses the signed-in person belongs to. */
export async function getBusinessesRequest(): Promise<IBusinessMembership[]> {
  const res = await Axios.get<IApiEnvelope<IBusinessMembership[]>>(TENANCY_ENDPOINTS.businesses);
  return unwrapArray<IBusinessMembership>(res.data);
}

/** `PUT /v1/businesses/{business}` — saves the sign-up's store setup step. */
export async function saveStoreSetupRequest({
  businessId,
  body,
}: {
  businessId: string;
  body: IStoreSetupRequest;
}): Promise<IBusinessMembership> {
  const res = await Axios.put<IApiEnvelope<IBusinessMembership>>(
    TENANCY_ENDPOINTS.business(businessId),
    body,
  );
  return res.data.data;
}

/** `GET /v1/businesses/{business}/branches` — one business's branches. */
export async function getBranchesRequest(businessId: string): Promise<IBranch[]> {
  const res = await Axios.get<IApiEnvelope<IBranch[]>>(TENANCY_ENDPOINTS.branches(businessId));
  return unwrapArray<IBranch>(res.data);
}
