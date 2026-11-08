const CUSTOMER_FACING_PREFIXES = ["/display", "/shop", "/pay", "/payment", "/d"];

/** Pages that customers see. They must never stream the business's own alerts, sync or notifications. */
export function isCustomerFacingPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return CUSTOMER_FACING_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
