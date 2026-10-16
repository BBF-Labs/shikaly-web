import type {
  IApiEnvelope,
  IBranch,
  IBusiness,
  IBusinessMembership,
  ICreateBranchRequest,
  ICreateBusinessRequest,
  IStoreSetupRequest,
} from "@/interface";
import { TENANCY_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/businesses` — the businesses the signed-in person belongs to. */
export async function getBusinessesRequest(): Promise<IBusinessMembership[]> {
  const res = await Axios.get<IApiEnvelope<IBusinessMembership[]>>(TENANCY_ENDPOINTS.businesses);
  return unwrapArray<IBusinessMembership>(res.data);
}

/** `POST /v1/businesses` — creates a new business tenant and provisioned starter store. */
export async function createBusinessRequest(data: ICreateBusinessRequest): Promise<IBusiness> {
  const res = await Axios.post<IApiEnvelope<IBusiness>>(TENANCY_ENDPOINTS.businesses, data);
  return res.data.data;
}

/** `GET /v1/businesses/{business}` — retrieves business details and branch list. */
export async function getBusinessRequest(businessId: string): Promise<IBusiness> {
  const res = await Axios.get<IApiEnvelope<IBusiness>>(TENANCY_ENDPOINTS.business(businessId));
  return res.data.data;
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

/** `POST /v1/businesses/{business}/branches` — adds a new retail or warehouse branch. */
export async function createBranchRequest(businessId: string, data: ICreateBranchRequest): Promise<IBranch> {
  const res = await Axios.post<IApiEnvelope<IBranch>>(TENANCY_ENDPOINTS.branches(businessId), data);
  return res.data.data;
}
