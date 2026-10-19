"use client";

import {
  AlertTriangle,
  Check,
  Lock,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useId, useMemo, useState } from "react";

import { Eyebrow } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAdminPermissionsQuery,
  useAdminRolesQuery,
  useSyncAdminRolePermissionsMutation,
} from "@/hooks/use-admin";
import { describeRequestError, ROUTES } from "@/lib";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface PermissionDefinition {
  id: string;
  key: string;
  name: string;
  description: string;
  module: "pos" | "inventory" | "staff" | "financials";
  riskLevel: "standard" | "sensitive" | "critical";
  roles: {
    owner: boolean;
    admin: boolean;
    manager: boolean;
    cashier: boolean;
    stockClerk: boolean;
  };
}

export const PERMISSION_CATALOG: PermissionDefinition[] = [
  // Point of Sale
  {
    id: "perm-pos-checkout",
    key: "pos.checkout",
    name: "Process Checkout & Till Sales",
    description: "Scan product barcodes, accept cash, Ghana QR and MoMo payments, and complete register transactions.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-pos-sales-create",
    key: "pos.sales.create",
    name: "Create Counter Sales & Hold Carts",
    description: "Create counter orders, hold active customer baskets, and resume held carts.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-pos-discounts-apply",
    key: "pos.discounts.apply",
    name: "Apply Transaction Discounts",
    description: "Apply line-item or transaction-level discounts during checkout.",
    module: "pos",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-pos-refunds-process",
    key: "pos.refunds.process",
    name: "Process Customer Refunds",
    description: "Authorize and issue customer returns and refund disbursements from register.",
    module: "pos",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-pos-shifts-open",
    key: "pos.shifts.open",
    name: "Open Cashier Shift",
    description: "Open a cashier shift and register opening cash float in the till drawer.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-pos-shifts-close",
    key: "pos.shifts.close",
    name: "Close & Reconcile Shift",
    description: "Close shift and submit end-of-shift blind cash-up reconciliation.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-pos-shifts-view",
    key: "pos.shifts.view",
    name: "View Shift Activity & History",
    description: "Review drawer float activity, cash variance, and historical cashier logs.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-pos-receipts-issue",
    key: "pos.receipts.issue",
    name: "Issue Receipts",
    description: "Print thermal register slips or transmit digital receipts to customers.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },

  // Inventory & Catalog
  {
    id: "perm-inv-view",
    key: "inventory.view",
    name: "View Inventory & Stock Balances",
    description: "Inspect current stock balances, batch lots, and expiry alerts across branches.",
    module: "inventory",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: true },
  },
  {
    id: "perm-inv-adjust",
    key: "inventory.adjust",
    name: "Adjust Stock & Shrinkage",
    description: "Perform manual inventory adjustments, shrinkage write-offs, and damage logs.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },
  {
    id: "perm-inv-transfer",
    key: "inventory.transfer",
    name: "Inter-Branch Stock Transfers",
    description: "Initiate, dispatch, and receive inter-branch inventory transfers.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },
  {
    id: "perm-inv-stock-takes",
    key: "inventory.stock-takes.create",
    name: "Execute Stock-Takes",
    description: "Execute periodic cycle counts and full physical stock-take audits.",
    module: "inventory",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },
  {
    id: "perm-catalog-view",
    key: "catalog.products.view",
    name: "View Product Catalog",
    description: "Browse product listings, variants, categories, barcodes, and units.",
    module: "inventory",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: true },
  },
  {
    id: "perm-catalog-manage",
    key: "catalog.products.manage",
    name: "Manage Products & Categories",
    description: "Create, edit, archive, and categorize products, SKUs, and variant definitions.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },
  {
    id: "perm-catalog-prices",
    key: "catalog.prices.manage",
    name: "Manage Retail & Wholesale Prices",
    description: "Configure base retail prices, wholesale tiers, and promotional pricing.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },

  // Staff & Security
  {
    id: "perm-staff-view",
    key: "staff.view",
    name: "View Staff Directory",
    description: "Browse store staff roster, branch allocations, and shift schedules.",
    module: "staff",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-staff-manage",
    key: "staff.manage",
    name: "Invite & Manage Staff",
    description: "Invite new team members, edit branch assignments, and revoke access.",
    module: "staff",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-roles-view",
    key: "roles.view",
    name: "View Role Definitions",
    description: "View assigned and custom permission roles across the business.",
    module: "staff",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-roles-manage",
    key: "roles.manage",
    name: "Configure Roles & Permissions",
    description: "Create custom positions, modify granular system capabilities, and assign security scopes.",
    module: "staff",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },

  // Financials & Governance
  {
    id: "perm-sales-orders-view",
    key: "sales.orders.view",
    name: "View Sales Orders",
    description: "Access order histories, transaction status, and customer invoices.",
    module: "financials",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-sales-invoices-view",
    key: "sales.invoices.view",
    name: "View Invoices & Billing",
    description: "Inspect GRA fiscalized tax invoices and accounting billings.",
    module: "financials",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-ledger-view",
    key: "ledger.view",
    name: "View General Ledger",
    description: "Review double-entry journal postings, trial balance, and chart of accounts.",
    module: "financials",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-ledger-post",
    key: "ledger.post",
    name: "Post Ledger Entries",
    description: "Post manual journal vouchers and end-of-period financial adjustments.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-reports-view",
    key: "reports.view",
    name: "View Analytics & Reports",
    description: "Access revenue dashboards, inventory valuation, and sales metrics.",
    module: "financials",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-reports-export",
    key: "reports.export",
    name: "Export Financial Reports",
    description: "Export financial statements, audit trails, and tax logs as PDF/Excel.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-compliance-view",
    key: "compliance.view",
    name: "View Statutory Compliance",
    description: "View Ghana Revenue Authority (GRA) E-VAT tax standing and KYC filings.",
    module: "financials",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-compliance-manage",
    key: "compliance.manage",
    name: "Manage Statutory Compliance & TIN",
    description: "Upload RGD certificates, manage GRA VAT standing, and update director Ghana Card KYC.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-settings-view",
    key: "settings.view",
    name: "View Business Settings",
    description: "View business profile, branch registry, and tax configuration.",
    module: "financials",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-settings-manage",
    key: "settings.manage",
    name: "Manage Settings & Store Policies",
    description: "Configure tax rates, operating hours, payment providers, and store policies.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-approvals-view",
    key: "approvals.view",
    name: "View Governance Approvals",
    description: "View pending approval requests and maker-checker history.",
    module: "financials",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-approvals-decide",
    key: "approvals.decide",
    name: "Decide Pending Approvals",
    description: "Approve or reject maker requests for discounts, refunds, or write-offs.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-sync-push",
    key: "sync.push",
    name: "Push Sync Data",
    description: "Push offline register operation batches to the cloud backend.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
];

type TRoleKey = "all" | "owner" | "admin" | "manager" | "cashier" | "stockClerk";
type TModuleKey = "all" | "pos" | "inventory" | "staff" | "financials";

function PermissionsContent() {
  const searchParams = useSearchParams();
  const initialRoleParam = searchParams.get("role");

  const permissionsQuery = useAdminPermissionsQuery();
  const rolesQuery = useAdminRolesQuery();
  const syncMutation = useSyncAdminRolePermissionsMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState<TModuleKey>("all");
  const [selectedRole, setSelectedRole] = useState<TRoleKey>(() => {
    if (initialRoleParam?.includes("owner")) return "owner";
    if (initialRoleParam?.includes("admin")) return "admin";
    if (initialRoleParam?.includes("manager")) return "manager";
    if (initialRoleParam?.includes("cashier")) return "cashier";
    if (initialRoleParam?.includes("stock")) return "stockClerk";
    return "all";
  });

  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
  const [dirtyRoleIds, setDirtyRoleIds] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  const searchInputId = useId();

  const roleMap = useMemo(() => {
    if (!rolesQuery.data || !Array.isArray(rolesQuery.data)) return {};
    const list = rolesQuery.data as any[];
    return {
      owner: list.find((r) => r.name?.toLowerCase() === "owner"),
      admin: list.find(
        (r) =>
          r.name?.toLowerCase() === "business administrator" ||
          (r.name?.toLowerCase().includes("admin") &&
            r.scope !== "platform" &&
            r.name?.toLowerCase() !== "platform administrator" &&
            r.business_id !== null)
      ),
      manager: list.find((r) => r.name?.toLowerCase().includes("manager")),
      cashier: list.find((r) => r.name?.toLowerCase().includes("cashier")),
      stockClerk: list.find((r) => r.name?.toLowerCase().includes("stock")),
    };
  }, [rolesQuery.data]);

  const activeBackendRole = selectedRole !== "all" ? roleMap[selectedRole] : null;

  const getRolePerms = (roleKey: "admin" | "manager" | "cashier" | "stockClerk"): string[] => {
    const role = roleMap[roleKey];
    if (role && rolePermissions[role.id]) {
      return rolePermissions[role.id];
    }
    if (role && Array.isArray(role.permissions)) {
      return role.permissions.map((p: any) =>
        typeof p === "string" ? p : p.permission ?? p.key ?? ""
      );
    }
    return PERMISSION_CATALOG.filter((p) => p.roles[roleKey]).map((p) => p.key);
  };

  const isRolePermitted = (roleKey: "owner" | "admin" | "manager" | "cashier" | "stockClerk", permKey: string): boolean => {
    if (roleKey === "owner") return true;
    const perms = getRolePerms(roleKey);
    return perms.includes("*") || perms.includes(permKey);
  };

  const handleToggleRolePermission = (
    roleKey: "owner" | "admin" | "manager" | "cashier" | "stockClerk",
    permKey: string
  ) => {
    if (roleKey === "owner") {
      toast.info("The Owner role retains wildcard capabilities (*) and cannot be restricted.");
      return;
    }
    const role = roleMap[roleKey];
    if (!role) {
      toast.error(`System role configuration for ${roleKey} is still synchronizing.`);
      return;
    }
    const current = getRolePerms(roleKey);
    const effectiveCurrent = current.includes("*")
      ? PERMISSION_CATALOG.map((p) => p.key)
      : current;
    const updated = effectiveCurrent.includes(permKey)
      ? effectiveCurrent.filter((k) => k !== permKey)
      : [...effectiveCurrent, permKey];

    setRolePermissions((prev) => ({
      ...prev,
      [role.id]: updated,
    }));
    setDirtyRoleIds((prev) => new Set(prev).add(role.id));
  };

  const handleSaveAll = async () => {
    if (dirtyRoleIds.size === 0) return;
    setIsSaving(true);
    try {
      const promises = Array.from(dirtyRoleIds).map((roleId) => {
        const perms = rolePermissions[roleId] ?? [];
        return syncMutation.mutateAsync({
          roleId,
          data: { permissions: perms },
        });
      });
      await Promise.all(promises);
      setDirtyRoleIds(new Set());
      toast.success("Role permissions updated successfully");
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to update role permissions");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardAll = () => {
    setRolePermissions({});
    setDirtyRoleIds(new Set());
    toast.info("Unsaved permission changes discarded");
  };

  const filteredPermissions = useMemo(() => {
    return PERMISSION_CATALOG.filter((perm) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        perm.name.toLowerCase().includes(q) ||
        perm.key.toLowerCase().includes(q) ||
        perm.description.toLowerCase().includes(q);

      const matchesModule = selectedModule === "all" || perm.module === selectedModule;

      const matchesRole =
        selectedRole === "all" || isRolePermitted(selectedRole, perm.key);

      return matchesSearch && matchesModule && matchesRole;
    });
  }, [searchQuery, selectedModule, selectedRole, roleMap, rolePermissions]);

  const criticalCount = PERMISSION_CATALOG.filter((p) => p.riskLevel === "critical").length;
  const sensitiveCount = PERMISSION_CATALOG.filter((p) => p.riskLevel === "sensitive").length;

  return (
    <div className="flex flex-col gap-6 w-full pb-16">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Eyebrow className="text-ember">Staff &amp; Roles</Eyebrow>
        <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl text-charcoal dark:text-foreground">
          Permissions Matrix
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-[0.9375rem]">
          Inspect and configure granular capabilities across Point of Sale, inventory, shifts, and financials. Click any role cell to toggle access.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Capabilities */}
        <Card
          variant="forest"
          className="relative isolate overflow-hidden p-5 text-white shadow-xs sm:p-6 flex flex-col justify-between"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
          />
          <div>
            <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">
              Total Capabilities
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight">
              {PERMISSION_CATALOG.length} permissions
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              4 Core modules
            </span>
          </div>
        </Card>

        {/* 2. Critical Controls */}
        <Card
          variant="interactive"
          className="p-5 shadow-xs sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Critical Controls
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {criticalCount} critical
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-[#fbefd6] text-[#b7791f]">
              <Lock className="size-3.5" aria-hidden="true" />
              Requires manager/owner
            </span>
          </div>
        </Card>

        {/* 3. Sensitive Actions */}
        <Card
          variant="interactive"
          className="p-5 shadow-xs sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Sensitive Actions
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {sensitiveCount} sensitive
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
              <AlertTriangle className="size-3.5" aria-hidden="true" />
              Discounts, costs &amp; PINs
            </span>
          </div>
        </Card>

        {/* 4. Active Roles */}
        <Card
          variant="interactive"
          className="p-5 shadow-xs sm:p-6 flex flex-col justify-between"
        >
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Configured Roles
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              5 System Roles
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <Shield className="size-3.5" aria-hidden="true" />
              Granular Matrix
            </span>
          </div>
        </Card>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative min-w-60 flex-1">
          <Input
            id={searchInputId}
            type="search"
            leftIcon={<Search className="size-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search permissions by name, key or description…"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="seg max-w-full overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedModule("all")}
              className={cn(selectedModule === "all" && "on")}
            >
              All modules
            </button>
            <button
              type="button"
              onClick={() => setSelectedModule("pos")}
              className={cn(selectedModule === "pos" && "on")}
            >
              POS
            </button>
            <button
              type="button"
              onClick={() => setSelectedModule("inventory")}
              className={cn(selectedModule === "inventory" && "on")}
            >
              Inventory
            </button>
            <button
              type="button"
              onClick={() => setSelectedModule("staff")}
              className={cn(selectedModule === "staff" && "on")}
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => setSelectedModule("financials")}
              className={cn(selectedModule === "financials" && "on")}
            >
              Financials
            </button>
          </div>

          <ButtonLink
            href={ROUTES.ROLES}
            variant="outline"
            size="sm"
          >
            <Shield className="size-3.5 text-green" aria-hidden="true" />
            <span>Manage roles</span>
          </ButtonLink>

          <ButtonLink
            href={ROUTES.STAFF}
            variant="outline"
            size="sm"
          >
            <Users className="size-3.5 text-green" aria-hidden="true" />
            <span>Staff roster</span>
          </ButtonLink>
        </div>
      </div>

      {/* Role Filter Sub-bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-stone dark:text-muted-foreground font-semibold shrink-0">
          Filter by role:
        </span>
        {(
          [
            { key: "all", label: "All Roles" },
            { key: "owner", label: "Owner" },
            { key: "admin", label: "Business Admin" },
            { key: "manager", label: "Manager" },
            { key: "cashier", label: "Cashier" },
            { key: "stockClerk", label: "Stock Clerk" },
          ] as const
        ).map((role) => (
          <Button
            key={role.key}
            type="button"
            variant={selectedRole === role.key ? "forest" : "outline"}
            size="xs"
            onClick={() => setSelectedRole(role.key)}
            className="rounded-full px-3 shrink-0"
          >
            {role.label}
          </Button>
        ))}
      </div>

      {/* Role Banner */}
      {selectedRole !== "all" && (
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-[12px] bg-forest/10 text-forest border border-forest/20 shrink-0">
              <Shield className="size-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-foreground">
                Role View: {selectedRole.toUpperCase()}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {selectedRole === "owner"
                  ? "Owner holds non-restrictable wildcard capabilities (*)."
                  : "Click any cell to toggle capabilities, then save changes."}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card className="overflow-hidden p-0" id="permissions-matrix">
        <div className="max-h-135 overflow-y-auto overflow-x-auto">
          <Table className="w-full text-left text-sm">
            <TableHeader className="sticky top-0 z-10 bg-sand/30 dark:bg-muted/80 backdrop-blur-xs">
              <TableRow>
                <TableHead scope="col" className="w-[38%] min-w-70 pl-6 pr-4">
                  Capability &amp; Description
                </TableHead>
                <TableHead scope="col" className="text-center w-[12%] min-w-22.5 px-3">
                  Module
                </TableHead>
                <TableHead scope="col" className="text-center w-[10%] min-w-22.5 px-3">
                  Risk
                </TableHead>
                <TableHead
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5 px-3",
                    selectedRole === "owner" && "bg-forest/10 font-bold"
                  )}
                >
                  Owner
                </TableHead>
                <TableHead
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5 px-3",
                    selectedRole === "admin" && "bg-forest/10 font-bold"
                  )}
                >
                  Admin
                </TableHead>
                <TableHead
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5 px-3",
                    selectedRole === "manager" && "bg-forest/10 font-bold"
                  )}
                >
                  Manager
                </TableHead>
                <TableHead
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5 px-3",
                    selectedRole === "cashier" && "bg-forest/10 font-bold"
                  )}
                >
                  Cashier
                </TableHead>
                <TableHead
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5 pl-3 pr-6",
                    selectedRole === "stockClerk" && "bg-forest/10 font-bold"
                  )}
                >
                  Stock Clerk
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPermissions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 px-6 text-center">
                    <div className="empty border-0 p-0">
                      <div className="tile-dark mb-3">
                        <ShieldAlert className="size-7" />
                      </div>
                      <h3 className="font-heading text-xl font-bold text-ink">No capabilities found</h3>
                      <p className="text-sm text-muted mt-1">
                        No permissions matching &ldquo;{searchQuery}&rdquo;. Try another filter or search term.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredPermissions.map((perm) => (
                  <TableRow key={perm.id} className="hover:bg-sand/15 dark:hover:bg-muted/30 transition-colors">
                    <TableCell className="pl-6 pr-4 py-3.5 whitespace-normal">
                      <div className="font-bold text-charcoal dark:text-foreground text-sm flex items-center gap-1.5">
                        <span>{perm.name}</span>
                      </div>
                      <p className="text-xs text-stone dark:text-muted-foreground mt-0.5 leading-snug">
                        {perm.description}
                      </p>
                    </TableCell>

                    <TableCell className="text-center px-3 py-3.5">
                      <span className="chip chip-neutral text-[11px] font-semibold uppercase tracking-wider">
                        {perm.module}
                      </span>
                    </TableCell>

                    <TableCell className="text-center px-3 py-3.5">
                      {perm.riskLevel === "critical" ? (
                        <span className="chip chip-warn text-[11px] font-bold">Critical</span>
                      ) : perm.riskLevel === "sensitive" ? (
                        <span className="chip chip-warn text-[11px] font-semibold text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300">
                          Sensitive
                        </span>
                      ) : (
                        <span className="chip chip-ok text-[11px] font-medium">Standard</span>
                      )}
                    </TableCell>

                    {/* Owner */}
                    <TableCell
                      className={cn(
                        "text-center px-3 py-3.5 cursor-not-allowed opacity-90",
                        selectedRole === "owner" && "bg-forest/5"
                      )}
                      onClick={() => handleToggleRolePermission("owner", perm.key)}
                      title="Owner holds non-restrictable wildcard capabilities (*)"
                    >
                      <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <Check className="size-3.5 stroke-3" />
                      </span>
                    </TableCell>

                    {/* Admin */}
                    <TableCell
                      className={cn(
                        "text-center px-3 py-3.5 transition-colors cursor-pointer group",
                        selectedRole === "admin" && "bg-forest/5"
                      )}
                      onClick={() => handleToggleRolePermission("admin", perm.key)}
                      title="Click to toggle Business Admin capability"
                    >
                      <span className="inline-grid place-items-center size-6 rounded-full transition-transform group-hover:scale-110">
                        {isRolePermitted("admin", perm.key) ? (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <Check className="size-3.5 stroke-3" />
                          </span>
                        ) : (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40 group-hover:bg-stone/20">
                            <X className="size-3" />
                          </span>
                        )}
                      </span>
                    </TableCell>

                    {/* Manager */}
                    <TableCell
                      className={cn(
                        "text-center px-3 py-3.5 transition-colors cursor-pointer group",
                        selectedRole === "manager" && "bg-forest/5"
                      )}
                      onClick={() => handleToggleRolePermission("manager", perm.key)}
                      title="Click to toggle Manager capability"
                    >
                      <span className="inline-grid place-items-center size-6 rounded-full transition-transform group-hover:scale-110">
                        {isRolePermitted("manager", perm.key) ? (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <Check className="size-3.5 stroke-3" />
                          </span>
                        ) : (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40 group-hover:bg-stone/20">
                            <X className="size-3" />
                          </span>
                        )}
                      </span>
                    </TableCell>

                    {/* Cashier */}
                    <TableCell
                      className={cn(
                        "text-center px-3 py-3.5 transition-colors cursor-pointer group",
                        selectedRole === "cashier" && "bg-forest/5"
                      )}
                      onClick={() => handleToggleRolePermission("cashier", perm.key)}
                      title="Click to toggle Cashier capability"
                    >
                      <span className="inline-grid place-items-center size-6 rounded-full transition-transform group-hover:scale-110">
                        {isRolePermitted("cashier", perm.key) ? (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <Check className="size-3.5 stroke-3" />
                          </span>
                        ) : (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40 group-hover:bg-stone/20">
                            <X className="size-3" />
                          </span>
                        )}
                      </span>
                    </TableCell>

                    {/* Stock Clerk */}
                    <TableCell
                      className={cn(
                        "text-center pl-3 pr-6 py-3.5 transition-colors cursor-pointer group",
                        selectedRole === "stockClerk" && "bg-forest/5"
                      )}
                      onClick={() => handleToggleRolePermission("stockClerk", perm.key)}
                      title="Click to toggle Stock Clerk capability"
                    >
                      <span className="inline-grid place-items-center size-6 rounded-full transition-transform group-hover:scale-110">
                        {isRolePermitted("stockClerk", perm.key) ? (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <Check className="size-3.5 stroke-3" />
                          </span>
                        ) : (
                          <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40 group-hover:bg-stone/20">
                            <X className="size-3" />
                          </span>
                        )}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Floating Batch Save Bar */}
      {dirtyRoleIds.size > 0 && (
        <div className="fixed bottom-6 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <Card className="pointer-events-auto flex items-center gap-4 rounded-[12px] border-[1.5px] border-border bg-card px-5 py-3 shadow-[4px_4px_0_var(--ink)] dark:border-foreground/30 dark:shadow-[4px_4px_0_var(--foreground)] animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-ember animate-pulse" />
              <span className="text-xs font-bold text-foreground">
                Unsaved changes ({dirtyRoleIds.size} {dirtyRoleIds.size === 1 ? "role" : "roles"})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="xs" onClick={handleDiscardAll}>
                Discard
              </Button>
              <Button
                type="button"
                variant="forest"
                size="xs"
                pending={isSaving || syncMutation.isPending}
                onClick={handleSaveAll}
              >
                Save All Changes
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

export default function PermissionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-stone">Loading permissions…</div>}>
      <PermissionsContent />
    </Suspense>
  );
}
