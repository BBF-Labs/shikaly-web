import type {
  IApiEnvelope,
  IAcceptInvitationRequest,
  IAcceptInvitationResponse,
  ICashierPinRequest,
  IInviteStaffRequest,
  IStaffActivityItem,
  TStaffActivityData,
  IStaffListResponse,
  IStaffMember,
  IUpdateStaffRequest,
} from "@/interface";
import { STAFF_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/staff` — active staff members and pending invites for the active business. */
export async function getStaffListRequest(): Promise<IStaffListResponse> {
  const res = await Axios.get<IApiEnvelope<IStaffListResponse>>(STAFF_ENDPOINTS.staff);
  return res.data.data;
}

/** `GET /v1/staff/{staff}` — retrieves single staff member profile details. */
export async function getStaffMemberRequest(staffId: string): Promise<IStaffMember> {
  const res = await Axios.get<IApiEnvelope<IStaffMember>>(STAFF_ENDPOINTS.member(staffId));
  return res.data.data;
}

/** `POST /v1/staff` — invites a new staff member or creates their account directly. */
export async function inviteStaffRequest(body: IInviteStaffRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(STAFF_ENDPOINTS.staff, body);
  return res.data.data;
}

/** `PUT /v1/staff/{staff}` — updates a staff member's title, role, branch, or active status. */
export async function updateStaffRequest({
  staffId,
  body,
}: {
  staffId: string;
  body: IUpdateStaffRequest;
}): Promise<IStaffMember> {
  const res = await Axios.put<IApiEnvelope<IStaffMember>>(STAFF_ENDPOINTS.member(staffId), body);
  return res.data.data;
}

/** `POST /v1/staff/{staff}/pin` — sets or verifies a cashier quick-switch PIN. */
export async function setStaffPinRequest({
  staffId,
  body,
}: {
  staffId: string;
  body: ICashierPinRequest;
}): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(STAFF_ENDPOINTS.pin(staffId), body);
  return res.data.data;
}

/** `GET /v1/staff/{staff}/activity` — recent cashier activities (sales, voids, refunds). */
export async function getStaffActivityRequest(staffId: string): Promise<TStaffActivityData> {
  const res = await Axios.get<IApiEnvelope<TStaffActivityData>>(STAFF_ENDPOINTS.activity(staffId));
  return res.data.data;
}

export async function acceptInvitationRequest(body: IAcceptInvitationRequest): Promise<IAcceptInvitationResponse> {
  const res = await Axios.post<IApiEnvelope<IAcceptInvitationResponse>>(STAFF_ENDPOINTS.acceptInvitation, body);
  return res.data.data;
}
