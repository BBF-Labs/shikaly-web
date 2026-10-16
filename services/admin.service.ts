import type {
  IAdminQueueHealth,
  IAdminSupportGrant,
  IAdminTenant,
  IApiEnvelope,
  ICreateRoleRequest,
  ICreateSupportGrantRequest,
  IListAdminTenantParams,
  IReactivateTenantRequest,
  ISuspendTenantRequest,
  ISyncRolePermissionsRequest,
  IUpdateRoleRequest,
} from "@/interface";
import { ADMIN_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/admin/permissions` — lists full catalogue of granular platform permissions. */
export async function listAdminPermissionsRequest(): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(ADMIN_ENDPOINTS.permissions);
  return unwrapArray(res.data);
}

/** `GET /v1/admin/roles` — lists defined IAM roles and their assigned permission scopes. */
export async function listAdminRolesRequest(): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(ADMIN_ENDPOINTS.roles);
  return unwrapArray(res.data);
}

/** `POST /v1/admin/roles` — creates a new custom role within the business. */
export async function createAdminRoleRequest(data: ICreateRoleRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.roles, data);
  return res.data.data;
}

/** `GET /v1/admin/roles/{id}` — retrieves a role and its granted capability list. */
export async function getAdminRoleRequest(roleId: string): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.role(roleId));
  return res.data.data;
}

/** `PUT /v1/admin/roles/{id}` — updates role label and description. */
export async function updateAdminRoleRequest(roleId: string, data: IUpdateRoleRequest): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.role(roleId), data);
  return res.data.data;
}

/** `DELETE /v1/admin/roles/{id}` — removes an unused custom role. */
export async function deleteAdminRoleRequest(roleId: string): Promise<unknown> {
  const res = await Axios.delete<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.role(roleId));
  return res.data.data;
}

/** `PUT /v1/admin/roles/{id}/permissions` — syncs granted permissions for a role. */
export async function syncAdminRolePermissionsRequest(
  roleId: string,
  data: ISyncRolePermissionsRequest,
): Promise<unknown> {
  const res = await Axios.put<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.rolePermissions(roleId), data);
  return res.data.data;
}

/** `GET /v1/admin/tenants` — lists tenant businesses for platform administration. */
export async function listAdminTenantsRequest(params: IListAdminTenantParams = {}): Promise<IAdminTenant[]> {
  const res = await Axios.get<IApiEnvelope<IAdminTenant[]>>(ADMIN_ENDPOINTS.tenants, {
    params,
  });
  return unwrapArray<IAdminTenant>(res.data, "tenants");
}

/** `GET /v1/admin/tenants/{id}` — retrieves platform tenant profile and metrics. */
export async function getAdminTenantRequest(tenantId: string): Promise<IAdminTenant> {
  const res = await Axios.get<IApiEnvelope<IAdminTenant>>(ADMIN_ENDPOINTS.tenant(tenantId));
  return res.data.data;
}

/** `POST /v1/admin/tenants/{id}/suspend` — places a tenant business into suspended state. */
export async function suspendAdminTenantRequest(tenantId: string, data: ISuspendTenantRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.suspendTenant(tenantId), data);
  return res.data.data;
}

/** `POST /v1/admin/tenants/{id}/reactivate` — reactivates a suspended tenant business. */
export async function reactivateAdminTenantRequest(tenantId: string, data: IReactivateTenantRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(ADMIN_ENDPOINTS.reactivateTenant(tenantId), data);
  return res.data.data;
}

/** `GET /v1/admin/queues/health` — checks Horizon queue worker health and pending jobs. */
export async function getAdminQueuesHealthRequest(): Promise<IAdminQueueHealth> {
  const res = await Axios.get<IApiEnvelope<IAdminQueueHealth>>(ADMIN_ENDPOINTS.queuesHealth);
  return res.data.data;
}

/** `GET /v1/admin/support-grants` — lists active cross-tenant support sessions. */
export async function listAdminSupportGrantsRequest(): Promise<IAdminSupportGrant[]> {
  const res = await Axios.get<IApiEnvelope<IAdminSupportGrant[]>>(ADMIN_ENDPOINTS.supportGrants);
  return unwrapArray<IAdminSupportGrant>(res.data, "grants");
}

/** `POST /v1/admin/support-grants` — initiates a timed support session into a tenant. */
export async function createAdminSupportGrantRequest(data: ICreateSupportGrantRequest): Promise<IAdminSupportGrant> {
  const res = await Axios.post<IApiEnvelope<IAdminSupportGrant>>(ADMIN_ENDPOINTS.supportGrants, data);
  return res.data.data;
}

/** `POST /v1/admin/support-grants/{id}/revoke` — revokes active support staff access immediately. */
export async function revokeAdminSupportGrantRequest(grantId: string): Promise<IAdminSupportGrant> {
  const res = await Axios.post<IApiEnvelope<IAdminSupportGrant>>(ADMIN_ENDPOINTS.revokeSupportGrant(grantId));
  return res.data.data;
}

