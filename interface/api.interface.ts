/**
 * The scope filter a dashboard read query sends: business and branch.
 */
export interface IReadScopeParams {
  business_id?: string;
  branch_id?: string;
}

/** Shared response envelope every Shikaly API endpoint returns. */
export interface IApiEnvelope<T> {
  status: boolean;
  code: string;
  message: string;
  data: T;
  recovery_hint: string | null;
}

/** The `meta` block of a Laravel-paginated list — the one shape every paginated endpoint returns. */
export interface IPaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

/** A `{ label, value }` choice — every select, filter and scope dropdown option. */
export interface ISelectOption {
  label: string;
  value: string;
}

/** One page of a Laravel-paginated list (`data` + `meta`), unwrapped by `unwrapPage`. */
export interface IPage<T> {
  items: T[];
  /** Rows across every page, from `meta.total`. */
  total: number;
  /** From `meta.last_page`; 1 when the endpoint isn't paginated. */
  pageCount: number;
}

/**
 * The slice of a TanStack Query result a pure component reads. The page owns the query (a
 * component never calls a `use*Query` hook — `.ai/rules/architecture.md`) and passes this down; a
 * `UseQueryResult` is assignable to it as is.
 */
export interface IQueryState<T> {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  isFetching?: boolean;
  refetch?: () => unknown;
}

export interface IPasskeyCredential {
  id: string;
  rawId: string;
  response: Record<string, unknown>;
  type: string;
  clientExtensionResults?: Record<string, unknown>;
  authenticatorAttachment?: string;
}

export interface IPasskeyAssertion {
  id: string;
  rawId: string;
  response: Record<string, unknown>;
  type: string;
  clientExtensionResults?: Record<string, unknown>;
  authenticatorAttachment?: string;
}

export interface IProviderAuthorizationData {
  provider: string;
  authorization_url?: string;
  redirect_url?: string;
  reference?: string;
  ref?: string;
  transaction_reference?: string;
  amount_minor?: number;
  amount?: number;
  email?: string;
  currency?: string;
  channels?: string[];
  access_code?: string;
}

export interface IRefreshTokenData {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

export type IRefreshTokenResponse = IApiEnvelope<IRefreshTokenData>;
