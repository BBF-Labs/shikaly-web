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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  // POS
  {
    id: "perm-pos-sell",
    key: "pos.sell",
    name: "Process Checkout & Till Sales",
    description: "Scan product barcodes, accept cash, Ghana QR and MoMo payments, and issue receipts.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },
  {
    id: "perm-pos-discounts",
    key: "pos.discounts",
    name: "Apply Transaction Discounts",
    description: "Apply discretionary percentage or flat Ghana Cedi price discounts at the till.",
    module: "pos",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-pos-refunds",
    key: "pos.refunds",
    name: "Issue Customer Refunds",
    description: "Process product returns, dispense cash refunds from the drawer, and restock returned items.",
    module: "pos",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-pos-override",
    key: "pos.price_override",
    name: "Direct Price Overrides",
    description: "Override locked item retail pricing during checkout without back-office approval.",
    module: "pos",
    riskLevel: "critical",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-pos-shift",
    key: "pos.shift_open_close",
    name: "Open & Blind Cash-Up Shifts",
    description: "Count opening drawer float, submit blind end-of-day cash tallies, and hand over register.",
    module: "pos",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: false },
  },

  // Inventory
  {
    id: "perm-inv-view",
    key: "inventory.view",
    name: "View Catalog & Stock Levels",
    description: "Lookup product names, check batch expiry dates, and inspect branch stock quantities.",
    module: "inventory",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: true, stockClerk: true },
  },
  {
    id: "perm-inv-manage",
    key: "inventory.manage",
    name: "Receive Stock & Adjust Batches",
    description: "Add new product SKUs, log purchase order deliveries, and perform stock count reconciliations.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },
  {
    id: "perm-inv-labels",
    key: "inventory.labels",
    name: "Generate Barcodes & Print Labels",
    description: "Design shelf-edge tags, generate EAN/Code128 barcodes, and print thermal adhesive rolls.",
    module: "inventory",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },
  {
    id: "perm-inv-cost",
    key: "inventory.cost_price",
    name: "View Landed Costs & Margins",
    description: "Inspect supplier purchase prices, landed customs duties, and wholesale profit margins.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-inv-transfers",
    key: "inventory.transfers",
    name: "Inter-Branch Stock Transfers",
    description: "Dispatch and acknowledge receipt of inventory transfer manifests between store locations.",
    module: "inventory",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: true },
  },

  // Staff & Shifts
  {
    id: "perm-staff-view",
    key: "staff.view",
    name: "View Personnel Directory",
    description: "Browse store staff roster, branch allocations, active shift schedules, and phone numbers.",
    module: "staff",
    riskLevel: "standard",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-staff-pins",
    key: "staff.pins",
    name: "Reset Till Unlock PINs",
    description: "Generate and securely reset 4–6 digit cashier POS login and drawer unlock PINs.",
    module: "staff",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-shifts-review",
    key: "shifts.review",
    name: "Audit Shift Float Variances",
    description: "Investigate drawer shortages or overages, sign off on reconciliations, and lock shift logs.",
    module: "staff",
    riskLevel: "critical",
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

  // Financials
  {
    id: "perm-rep-sales",
    key: "reports.sales",
    name: "Access Revenue & Margin Analytics",
    description: "Export daily sales reports, GRA VAT tax reports, branch performance, and payment breakdown.",
    module: "financials",
    riskLevel: "sensitive",
    roles: { owner: true, admin: true, manager: true, cashier: false, stockClerk: false },
  },
  {
    id: "perm-payouts-manage",
    key: "payouts.manage",
    name: "Manage Settlements & Bank Accounts",
    description: "Initiate instant MoMo/bank payouts, view settlement ledger, and update beneficiary accounts.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: false, manager: false, cashier: false, stockClerk: false },
  },
  {
    id: "perm-compliance-manage",
    key: "compliance.manage",
    name: "Manage Statutory Compliance & TIN",
    description: "Upload RGD certificates, manage GRA VAT standing, and update director Ghana Card KYC.",
    module: "financials",
    riskLevel: "critical",
    roles: { owner: true, admin: false, manager: false, cashier: false, stockClerk: false },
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
  const [isSaving, setIsSaving] = useState(false);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simRole, setSimRole] = useState<"owner" | "admin" | "manager" | "cashier" | "stockClerk">("cashier");

  const searchInputId = useId();

  const activeBackendRole = useMemo(() => {
    if (!rolesQuery.data || !Array.isArray(rolesQuery.data)) return null;
    const list = rolesQuery.data as any[];
    if (selectedRole === "owner") return list.find((r) => r.name?.toLowerCase() === "owner");
    if (selectedRole === "admin") return list.find((r) => r.name?.toLowerCase().includes("admin"));
    if (selectedRole === "manager") return list.find((r) => r.name?.toLowerCase().includes("manager"));
    if (selectedRole === "cashier") return list.find((r) => r.name?.toLowerCase().includes("cashier"));
    if (selectedRole === "stockClerk") return list.find((r) => r.name?.toLowerCase().includes("stock"));
    return null;
  }, [rolesQuery.data, selectedRole]);

  const currentRolePerms = useMemo(() => {
    if (!activeBackendRole) return [];
    if (rolePermissions[activeBackendRole.id]) return rolePermissions[activeBackendRole.id];
    if (Array.isArray(activeBackendRole.permissions)) {
      return activeBackendRole.permissions.map((p: any) =>
        typeof p === "string" ? p : p.permission ?? p.key ?? ""
      );
    }
    return [];
  }, [activeBackendRole, rolePermissions]);

  const handleTogglePermission = (permKey: string) => {
    if (!activeBackendRole || activeBackendRole.name?.toLowerCase() === "owner") {
      if (activeBackendRole?.name?.toLowerCase() === "owner") {
        toast.info("The Owner role retains wildcard capabilities and cannot be restricted.");
      }
      return;
    }

    const current = currentRolePerms.includes(permKey)
      ? currentRolePerms.filter((k: string) => k !== permKey)
      : [...currentRolePerms, permKey];

    setRolePermissions((prev) => ({
      ...prev,
      [activeBackendRole.id]: current,
    }));
  };

  const handleSavePermissions = async () => {
    if (!activeBackendRole) return;
    setIsSaving(true);
    try {
      await syncMutation.mutateAsync({
        roleId: activeBackendRole.id,
        data: {
          permissions: currentRolePerms,
        },
      });
      toast.success(`Updated capabilities for ${activeBackendRole.name}`);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to update role permissions");
    } finally {
      setIsSaving(false);
    }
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
        selectedRole === "all" ||
        (activeBackendRole && rolePermissions[activeBackendRole.id]
          ? currentRolePerms.includes(perm.key)
          : perm.roles[selectedRole as keyof typeof perm.roles]);

      return matchesSearch && matchesModule && matchesRole;
    });
  }, [searchQuery, selectedModule, selectedRole, activeBackendRole, rolePermissions, currentRolePerms]);

  const criticalCount = PERMISSION_CATALOG.filter((p) => p.riskLevel === "critical").length;
  const sensitiveCount = PERMISSION_CATALOG.filter((p) => p.riskLevel === "sensitive").length;

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Eyebrow className="text-ember">Staff &amp; Roles</Eyebrow>
        <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl text-charcoal dark:text-foreground">
          Permissions Matrix
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-[0.9375rem]">
          Inspect granular capabilities across Point of Sale, inventory management, shift reconciliations, and financials.
        </p>
      </div>

      {/* KPI Cards: Following barcode & label / reports page card design */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Capabilities (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-forest p-5 text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)] sm:p-6 flex flex-col justify-between">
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
        </div>

        {/* 2. High-Security Controls */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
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
        </div>

        {/* 3. Sensitive Actions */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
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
        </div>

        {/* 4. Role Matrix Simulation */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Role Simulator
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              5 System Roles
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSimulatorOpen(true)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink hover:opacity-90 transition-opacity"
            >
              <span>Test permissions</span> &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Toolbar: Sits directly on page background outside of any cards */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search Input - fills remaining space */}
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

        {/* Module Filter Segmented Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end">
          <div className="seg">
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
          <button
            key={role.key}
            type="button"
            onClick={() => setSelectedRole(role.key)}
            className={cn(
              "px-3 py-1.5 rounded-full font-bold transition-all shrink-0",
              selectedRole === role.key
                ? "bg-forest text-white shadow-xs"
                : "bg-white dark:bg-card border border-stone/15 text-stone dark:text-muted-foreground hover:text-charcoal dark:hover:text-foreground"
            )}
          >
            {role.label}
          </button>
        ))}
      </div>

      {/* Role Customization Banner */}
      {selectedRole !== "all" && activeBackendRole && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border-[1.5px] border-border bg-white dark:bg-card shadow-[2px_2px_0_var(--ink)]">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-forest/10 text-forest border border-forest/20 shrink-0">
              <Shield className="size-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-foreground">
                Role: {activeBackendRole.name}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {activeBackendRole.name?.toLowerCase() === "owner"
                  ? "Owner holds non-restrictable wildcard capabilities (*)."
                  : "Click permissions in the table below to toggle access, then save changes."}
              </div>
            </div>
          </div>

          {activeBackendRole.name?.toLowerCase() !== "owner" && (
            <Button
              type="button"
              size="sm"
              disabled={isSaving || syncMutation.isPending}
              onClick={handleSavePermissions}
              className="h-8 px-4 text-xs font-bold border-[1.5px] border-border shadow-[2px_2px_0_var(--ink)] hover:-translate-y-0.5"
            >
              {isSaving || syncMutation.isPending ? "Saving Changes..." : "Save Role Permissions"}
            </Button>
          )}
        </div>
      )}

      {/* ONLY thing in a card is the table: Scrollable container for View All */}
      <Card className="overflow-hidden p-0" id="permissions-matrix">
        <div className="max-h-135 overflow-y-auto overflow-x-auto">
          <table className="tbl w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-sand/30 dark:bg-muted/80 backdrop-blur-xs">
              <tr>
                <th scope="col" className="w-[38%] min-w-70">
                  Capability &amp; Description
                </th>
                <th scope="col" className="text-center w-[12%] min-w-22.5">
                  Module
                </th>
                <th scope="col" className="text-center w-[10%] min-w-22.5">
                  Risk
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5",
                    selectedRole === "owner" && "bg-forest/10 font-bold"
                  )}
                >
                  Owner
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5",
                    selectedRole === "admin" && "bg-forest/10 font-bold"
                  )}
                >
                  Admin
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5",
                    selectedRole === "manager" && "bg-forest/10 font-bold"
                  )}
                >
                  Manager
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5",
                    selectedRole === "cashier" && "bg-forest/10 font-bold"
                  )}
                >
                  Cashier
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-17.5",
                    selectedRole === "stockClerk" && "bg-forest/10 font-bold"
                  )}
                >
                  Stock Clerk
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredPermissions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <div className="empty border-0 p-0">
                      <div className="tile-dark mb-3">
                        <ShieldAlert className="size-7" />
                      </div>
                      <h3 className="font-heading text-xl font-bold text-ink">No capabilities found</h3>
                      <p className="text-sm text-muted mt-1">
                        No permissions matching &ldquo;{searchQuery}&rdquo;. Try another filter or search term.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPermissions.map((perm) => (
                  <tr key={perm.id} className="hover:bg-sand/15 dark:hover:bg-muted/30 transition-colors">
                    <td className="py-3.5">
                      <div className="font-bold text-charcoal dark:text-foreground text-sm flex items-center gap-1.5">
                        <span>{perm.name}</span>
                      </div>
                      <p className="text-xs text-stone dark:text-muted-foreground mt-0.5 leading-snug">
                        {perm.description}
                      </p>
                    </td>

                    <td className="text-center py-3.5">
                      <span className="chip chip-neutral text-[11px] font-semibold uppercase tracking-wider">
                        {perm.module}
                      </span>
                    </td>

                    <td className="text-center py-3.5">
                      {perm.riskLevel === "critical" ? (
                        <span className="chip chip-warn text-[11px] font-bold">Critical</span>
                      ) : perm.riskLevel === "sensitive" ? (
                        <span className="chip chip-warn text-[11px] font-semibold text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300">
                          Sensitive
                        </span>
                      ) : (
                        <span className="chip chip-ok text-[11px] font-medium">Standard</span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5",
                        selectedRole === "owner" && "bg-forest/5"
                      )}
                    >
                      {perm.roles.owner ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-3" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5 transition-colors",
                        selectedRole === "admin" && "bg-forest/5 hover:bg-forest/10 cursor-pointer"
                      )}
                      onClick={() => selectedRole === "admin" && handleTogglePermission(perm.key)}
                      title={selectedRole === "admin" ? "Click to toggle this capability" : undefined}
                    >
                      {(activeBackendRole?.name?.toLowerCase().includes("admin") && rolePermissions[activeBackendRole.id]
                        ? currentRolePerms.includes(perm.key)
                        : perm.roles.admin) ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-3" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5 transition-colors",
                        selectedRole === "manager" && "bg-forest/5 hover:bg-forest/10 cursor-pointer"
                      )}
                      onClick={() => selectedRole === "manager" && handleTogglePermission(perm.key)}
                      title={selectedRole === "manager" ? "Click to toggle this capability" : undefined}
                    >
                      {(activeBackendRole?.name?.toLowerCase().includes("manager") && rolePermissions[activeBackendRole.id]
                        ? currentRolePerms.includes(perm.key)
                        : perm.roles.manager) ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-3" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5 transition-colors",
                        selectedRole === "cashier" && "bg-forest/5 hover:bg-forest/10 cursor-pointer"
                      )}
                      onClick={() => selectedRole === "cashier" && handleTogglePermission(perm.key)}
                      title={selectedRole === "cashier" ? "Click to toggle this capability" : undefined}
                    >
                      {(activeBackendRole?.name?.toLowerCase().includes("cashier") && rolePermissions[activeBackendRole.id]
                        ? currentRolePerms.includes(perm.key)
                        : perm.roles.cashier) ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-3" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5 transition-colors",
                        selectedRole === "stockClerk" && "bg-forest/5 hover:bg-forest/10 cursor-pointer"
                      )}
                      onClick={() => selectedRole === "stockClerk" && handleTogglePermission(perm.key)}
                      title={selectedRole === "stockClerk" ? "Click to toggle this capability" : undefined}
                    >
                      {(activeBackendRole?.name?.toLowerCase().includes("stock") && rolePermissions[activeBackendRole.id]
                        ? currentRolePerms.includes(perm.key)
                        : perm.roles.stockClerk) ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-3" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Interactive Simulator Modal */}
      {simulatorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-card border border-stone/20 dark:border-border p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-stone/15 dark:border-border">
              <div>
                <h3 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                  Role Capability Simulator
                </h3>
                <p className="text-xs text-stone dark:text-muted-foreground mt-0.5">
                  Verify exactly what actions a role is authorized to perform.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimulatorOpen(false)}
                className="size-8 rounded-lg grid place-items-center text-stone hover:bg-stone/10 dark:hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1.5">
                  Select Role to Test
                </label>
                <Select
                  value={simRole}
                  onValueChange={(val) => val && setSimRole(val as typeof simRole)}
                >
                  <SelectTrigger className="font-semibold">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="owner">Owner (Full Authority)</SelectItem>
                    <SelectItem value="admin">Business Administrator</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="cashier">Cashier</SelectItem>
                    <SelectItem value="stockClerk">Stock Clerk</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-xl bg-sand/30 dark:bg-muted/40 p-4">
                <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block mb-2">
                  Authorization Summary for {simRole.toUpperCase()}
                </span>
                <div className="max-h-56 overflow-y-auto divide-y divide-stone/10 dark:divide-border/50 text-xs">
                  {PERMISSION_CATALOG.map((p) => {
                    const allowed = p.roles[simRole];
                    return (
                      <div key={p.id} className="py-2 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-charcoal dark:text-foreground">{p.name}</div>
                        </div>
                        {allowed ? (
                          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold bg-mint text-mint-ink shrink-0">
                            <Check className="size-3" />
                            <span>Allowed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold bg-stone/15 text-stone dark:bg-muted dark:text-muted-foreground shrink-0">
                            <X className="size-3" />
                            <span>Denied</span>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="forest"
                  size="sm"
                  onClick={() => setSimulatorOpen(false)}
                >
                  Done
                </Button>
              </div>
            </div>
          </div>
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
