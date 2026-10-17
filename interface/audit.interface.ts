/**
 * Append-only audit trail and cryptographic hash-chain verification (`MOD-AUD`).
 */

export interface IAuditEntry {
  id: string;
  business_id: string | null;
  seq: number;
  actor_user_id: string;
  actor_role: string | null;
  device_id: string | null;
  branch_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  reason: string | null;
  offline: boolean;
  prev_hash: string | null;
  hash: string;
  server_time: string;
  device_time: string | null;
}

export interface IAuditLogsFilter {
  actor_user_id?: string;
  action?: string;
  target_type?: string;
  from_date?: string;
  to_date?: string;
  per_page?: number;
  page?: number;
  business_id?: string;
}

export interface IAuditChainVerification {
  valid: boolean;
  total_entries: number;
  head_hash?: string | null;
  broken_seq?: number;
  reason?: string;
}

export interface IAuditExportResponse {
  business_id: string;
  chain_status: IAuditChainVerification;
  exported_by_user_id: string;
  exported_at: string;
  entries_count: number;
  entries: IAuditEntry[];
}
