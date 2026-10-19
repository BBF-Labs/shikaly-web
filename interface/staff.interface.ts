/**
 * Staff and Permissions interfaces (MOD-STF).
 * Governs staff provisioning, role bindings, cashier PIN management, and activity logs.
 */

export interface IStaffMember {
  user_id: string;
  display_name: string;
  title: string | null;
  email: string;
  phone: string;
  role_id: string;
  role: string;
  branch_id: string;
  status: string;
  has_pin: boolean | string;
  started_on: string | null;
}

export interface IStaffInvitation {
  id: string;
  email: string | null;
  phone: string | null;
  role_id: string;
  branch_id: string | null;
  expires_at: string | null;
  created_at: string | null;
}

export interface IStaffListResponse {
  staff: IStaffMember[];
  invitations: IStaffInvitation[];
}

export interface IInviteStaffRequest {
  name: string;
  role: string;
  email?: string | null;
  phone?: string | null;
  branch_id?: string | null;
  title?: string | null;
  pin?: string | null;
  direct_creation?: boolean | null;
  business_id?: string | null;
}

export interface IUpdateStaffRequest {
  display_name?: string | null;
  title?: string | null;
  role?: string | null;
  branch_id?: string | null;
  started_on?: string | null;
  status?: "active" | "deactivated" | null;
  business_id?: string | null;
}

export interface ICashierPinRequest {
  pin: string;
  action: "set" | "verify";
  business_id?: string;
}

export interface IStaffActivityItem {
  id: string;
  staff_id: string;
  action: string;
  details?: string | null;
  occurred_at: string;
}

export interface IStaffActivitySummary {
  staff_user_id: string;
  business_id: string;
  sales_count: number;
  sales_total_minor: number;
  discounts_total_minor: number;
  voids_count: number;
  refunds_count: number;
  refunds_total_minor: number;
  shifts_count: number;
  recent_orders: Array<{
    id: string;
    status: string;
    total_minor: number;
    currency: string;
    created_at: string;
  }>;
}

export type TStaffActivityData = IStaffActivitySummary | IStaffActivityItem[];

export interface IAcceptInvitationRequest {
  token: string;
  name?: string | null;
}

export interface IAcceptInvitationResponse {
  user_id: string;
  business_id: string;
  email: string;
  branch_id?: string | null;
  role_id: string;
}
