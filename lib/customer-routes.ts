const CUSTOMER_FACING_PREFIXES = ["/display", "/shop", "/pay", "/payment", "/d"];
const TILL_PREFIXES = ["/till", "/pos"];
const TILL_SYNC_PREFIXES = [...TILL_PREFIXES, "/dashboard"];

function isUnder(pathname: string | null | undefined, prefixes: readonly string[]): boolean {
  if (!pathname) return false;
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

// The till's own pages: pairing and sign-in, the POS and its shift and sync screens.
export function isTillPath(pathname: string | null | undefined): boolean {
  return isUnder(pathname, TILL_PREFIXES);
}

// Pages where a paired till flushes its outbox. Public pages never sync, so they never meet a revoked token.
export function isTillSyncPath(pathname: string | null | undefined): boolean {
  return isUnder(pathname, TILL_SYNC_PREFIXES);
}

/** Pages that customers see. They must never stream the business's own alerts, sync or notifications. */
export function isCustomerFacingPath(pathname: string | null | undefined): boolean {
  return isUnder(pathname, CUSTOMER_FACING_PREFIXES);
}
