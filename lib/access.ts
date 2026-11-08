import type { IAuthority } from "@/interface";

import { can, canAny, resolveEffectiveScope } from "./authorization";

export type TAuthorities = IAuthority[] | undefined | null;

const authoritiesOf = (authorities: TAuthorities): IAuthority[] | undefined => authorities ?? undefined;
const holds = (authorities: TAuthorities, permission: string): boolean => can(authoritiesOf(authorities), permission);
const holdsAny = (authorities: TAuthorities, permissions: string[]): boolean => canAny(authoritiesOf(authorities), permissions);

export const canViewSalesReports = (a: TAuthorities): boolean => holds(a, "reports.view");
export const canExportReports = (a: TAuthorities): boolean => holds(a, "reports.export");
export const canViewStock = (a: TAuthorities): boolean => holds(a, "inventory.view");
export const canAdjustStock = (a: TAuthorities): boolean => holds(a, "inventory.adjust");
export const canTransferStock = (a: TAuthorities): boolean => holds(a, "inventory.transfer");
export const canManageProducts = (a: TAuthorities): boolean => holds(a, "catalog.products.manage");
export const canManagePrices = (a: TAuthorities): boolean => holds(a, "catalog.prices.manage");
export const canViewShifts = (a: TAuthorities): boolean => holds(a, "pos.shifts.view");
export const canOpenShifts = (a: TAuthorities): boolean => holds(a, "pos.shifts.open");
export const canSell = (a: TAuthorities): boolean => holds(a, "pos.checkout");
export const canMoveCash = (a: TAuthorities): boolean => holds(a, "pos.cash.move");
export const canViewLedger = (a: TAuthorities): boolean => holds(a, "ledger.view");
export const canPostLedger = (a: TAuthorities): boolean => holds(a, "ledger.post");
export const canViewStaff = (a: TAuthorities): boolean => holds(a, "staff.view");
export const canManageStaff = (a: TAuthorities): boolean => holds(a, "staff.manage");
export const canViewRoles = (a: TAuthorities): boolean => holds(a, "roles.view");
export const canManageRoles = (a: TAuthorities): boolean => holds(a, "roles.manage");
export const canViewApprovals = (a: TAuthorities): boolean => holds(a, "approvals.view");
export const canDecideApprovals = (a: TAuthorities): boolean => holds(a, "approvals.decide");
export const canConfigureApprovals = (a: TAuthorities): boolean => holds(a, "approvals.configure");
export const canViewSettings = (a: TAuthorities): boolean => holds(a, "settings.view");
export const canManageSettings = (a: TAuthorities): boolean => holds(a, "settings.manage");
export const canViewDocuments = (a: TAuthorities): boolean => holds(a, "documents.view");
export const canGenerateDocuments = (a: TAuthorities): boolean => holds(a, "documents.generate");
export const canViewCompliance = (a: TAuthorities): boolean => holds(a, "compliance.view");
export const canManagePayouts = (a: TAuthorities): boolean => holds(a, "compliance.manage");
export const canManageDevices = (a: TAuthorities): boolean => holds(a, "sync.devices.manage");

/** Whoever may set the business up (catalogue, staff or settings), so the setup checklist is theirs to see. */
export const canSetUpBusiness = (a: TAuthorities): boolean =>
  holdsAny(a, ["settings.manage", "staff.manage", "catalog.products.manage"]);

/** The till-only people: they can sell but have nothing to look at in the back office. */
export const isTillOnly = (a: TAuthorities): boolean =>
  holds(a, "pos.checkout") && !holdsAny(a, ["reports.export", "settings.view", "staff.view", "inventory.view", "ledger.view", "approvals.view"]);

/** Everything except what a signed-in person's permissions allow is hidden; "all branches" follows the scope, not the role. */
export const seesAllBranches = (a: TAuthorities): boolean => {
  const list = authoritiesOf(a);
  if (!list || list.length === 0) return false;
  return resolveEffectiveScope(list).isAllBranches || holds(a, "*");
};
