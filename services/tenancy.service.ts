import type {
  IApiEnvelope,
  IBranch,
  IBusiness,
  IBusinessMembership,
  IChecklistResponse,
  ICreateBranchRequest,
  ICreateBusinessRequest,
  IStoreSetupRequest,
  IToggleChecklistPayload,
  IUpdateBusinessRequest,
  IUpdateChecklistPayload,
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

/** `PUT /v1/businesses/{business}` — updates business fields such as its business type code. */
export async function updateBusinessRequest({
  businessId,
  body,
}: {
  businessId: string;
  body: IUpdateBusinessRequest;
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

export async function updateBranchRequest(
  businessId: string,
  branchId: string,
  data: Partial<ICreateBranchRequest>,
): Promise<IBranch> {
  const res = await Axios.put<IApiEnvelope<IBranch>>(TENANCY_ENDPOINTS.branch(businessId, branchId), data);
  return res.data.data;
}

/** `POST /v1/businesses/{business}/branches` — adds a new retail or warehouse branch. */
export async function createBranchRequest(businessId: string, data: ICreateBranchRequest): Promise<IBranch> {
  const res = await Axios.post<IApiEnvelope<IBranch>>(TENANCY_ENDPOINTS.branches(businessId), data);
  return res.data.data;
}

export async function getChecklistRequest(
  businessId: string,
  branchId?: string,
): Promise<IChecklistResponse> {
  const params = branchId && branchId !== "all" ? { branch_id: branchId } : {};
  const res = await Axios.get<IApiEnvelope<IChecklistResponse>>(
    TENANCY_ENDPOINTS.checklist(businessId),
    { params },
  );
  return res.data.data;
}

export async function updateChecklistRequest(
  businessId: string,
  payload: IUpdateChecklistPayload,
): Promise<IChecklistResponse> {
  const res = await Axios.put<IApiEnvelope<IChecklistResponse>>(
    TENANCY_ENDPOINTS.checklist(businessId),
    payload,
  );
  return res.data.data;
}

export async function toggleChecklistTaskRequest(
  businessId: string,
  payload: IToggleChecklistPayload,
): Promise<IChecklistResponse> {
  const res = await Axios.post<IApiEnvelope<IChecklistResponse>>(
    TENANCY_ENDPOINTS.checklistToggle(businessId),
    payload,
  );
  return res.data.data;
}

