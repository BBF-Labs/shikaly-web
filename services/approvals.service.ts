import type {
  IApiEnvelope,
  IConfigurePolicyRequest,
  IDecideRequest,
  IListRequestsParams,
  ISubmitApprovalRequest,
} from "@/interface";
import { APPROVAL_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/approvals/requests` — lists maker-checker approval requests. */
export async function listApprovalRequestsRequest(params: IListRequestsParams = {}): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(APPROVAL_ENDPOINTS.requests, {
    params,
  });
  return unwrapArray(res.data);
}

/** `GET /v1/approvals/requests/{id}` — retrieves a specific approval request details. */
export async function getApprovalRequestRequest(id: string): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(APPROVAL_ENDPOINTS.request(id));
  return res.data.data;
}

/** `POST /v1/approvals/requests` — submits a new operation requiring supervisor sign-off. */
export async function submitApprovalRequest(data: ISubmitApprovalRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(APPROVAL_ENDPOINTS.requests, data);
  return res.data.data;
}

/** `POST /v1/approvals/requests/{id}/decide` — approves or rejects a maker-checker request. */
export async function decideApprovalRequest(id: string, data: IDecideRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(APPROVAL_ENDPOINTS.decide(id), data);
  return res.data.data;
}

/** `GET /v1/approvals/policies` — lists approval policy rules and thresholds. */
export async function listApprovalPoliciesRequest(): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(APPROVAL_ENDPOINTS.policies);
  return unwrapArray(res.data);
}

/** `PUT /v1/approvals/policies` — configures threshold or enables approval requirement for an action. */
export async function configureApprovalPolicyRequest(data: IConfigurePolicyRequest): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(APPROVAL_ENDPOINTS.policies, data);
  return res.data.data;
}
