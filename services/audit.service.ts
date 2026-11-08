import type {
  IApiEnvelope,
  IAuditCategory,
  IAuditChainVerification,
  IAuditEntry,
  IAuditExportResponse,
  IAuditLogsFilter,
  IPage,
} from "@/interface";
import { AUDIT_ENDPOINTS, unwrapArray, unwrapPage } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/audit/logs` — retrieves paginated append-only audit trail logs. */
export async function listAuditLogsRequest(params?: IAuditLogsFilter): Promise<IPage<IAuditEntry>> {
  const res = await Axios.get<IApiEnvelope<IAuditEntry[]>>(AUDIT_ENDPOINTS.logs, { params });
  return unwrapPage<IAuditEntry>(res.data);
}

/** `GET /v1/audit/categories` — the filterable audit categories with display labels. */
export async function listAuditCategoriesRequest(): Promise<IAuditCategory[]> {
  const res = await Axios.get<IApiEnvelope<IAuditCategory[]>>(AUDIT_ENDPOINTS.categories);
  return unwrapArray<IAuditCategory>(res.data);
}

/** `GET /v1/audit/logs/{id}` — retrieves an individual audit entry with state snapshots and hash. */
export async function getAuditLogRequest(logId: string): Promise<IAuditEntry> {
  const res = await Axios.get<IApiEnvelope<IAuditEntry>>(AUDIT_ENDPOINTS.log(logId));
  return res.data.data;
}

/** `GET /v1/audit/verify` — runs cryptographic hash-chain verification across all audit records. */
export async function verifyAuditChainRequest(): Promise<IAuditChainVerification> {
  const res = await Axios.get<IApiEnvelope<IAuditChainVerification>>(AUDIT_ENDPOINTS.verify);
  return res.data.data;
}

/** `GET /v1/audit/export` — exports an audited, cryptographically verified audit log dump. */
export async function exportAuditLogsRequest(
  params?: { from_date?: string; to_date?: string; business_id?: string },
): Promise<IAuditExportResponse> {
  const res = await Axios.get<IApiEnvelope<IAuditExportResponse>>(AUDIT_ENDPOINTS.export, { params });
  return res.data.data;
}
