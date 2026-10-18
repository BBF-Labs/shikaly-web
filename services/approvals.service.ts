import type {
  IApiEnvelope,
  IApprovalPolicy,
  IApprovalRequest,
  IConfigurePolicyRequest,
  IDecideRequest,
  IListRequestsParams,
  ISubmitApprovalRequest,
} from "@/interface";
import { APPROVAL_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

export async function listApprovalRequestsRequest(params: IListRequestsParams = {}): Promise<IApprovalRequest[]> {
  const res = await Axios.get<IApiEnvelope<IApprovalRequest[]>>(APPROVAL_ENDPOINTS.requests, {
    params,
  });
  return unwrapArray<IApprovalRequest>(res.data);
}

export async function getApprovalRequestRequest(id: string): Promise<IApprovalRequest> {
  const res = await Axios.get<IApiEnvelope<IApprovalRequest>>(APPROVAL_ENDPOINTS.request(id));
  return res.data.data;
}

export async function submitApprovalRequest(data: ISubmitApprovalRequest): Promise<IApprovalRequest> {
  const res = await Axios.post<IApiEnvelope<IApprovalRequest>>(APPROVAL_ENDPOINTS.requests, data);
  return res.data.data;
}

export async function decideApprovalRequest(id: string, data: IDecideRequest): Promise<IApprovalRequest> {
  const res = await Axios.post<IApiEnvelope<IApprovalRequest>>(APPROVAL_ENDPOINTS.decide(id), data);
  return res.data.data;
}

export async function listApprovalPoliciesRequest(): Promise<IApprovalPolicy[]> {
  const res = await Axios.get<IApiEnvelope<IApprovalPolicy[]>>(APPROVAL_ENDPOINTS.policies);
  return unwrapArray<IApprovalPolicy>(res.data);
}

export async function configureApprovalPolicyRequest(data: IConfigurePolicyRequest): Promise<IApprovalPolicy> {
  const res = await Axios.put<IApiEnvelope<IApprovalPolicy>>(APPROVAL_ENDPOINTS.policies, data);
  return res.data.data;
}

