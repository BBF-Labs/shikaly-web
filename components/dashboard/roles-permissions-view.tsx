"use client";

import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Lock,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useId, useMemo, useState } from "react";

import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

interface PermissionItem {
  key: string;
  name: string;
  description: string;
}

interface PermissionGroup {
  module: "pos" | "inventory" | "staff" | "financials";
  label: string;
  permissions: PermissionItem[];
}

const PERMISSION_CATALOGUE: PermissionGroup[] = [
  {
    module: "pos",
    label: "Point of Sale",
    permissions: [
      { key: "pos.sell", name: "Create & Settle Sales", description: "Process customer checkouts with cash, card, and MoMo." },
      { key: "pos.discounts", name: "Apply Custom Discounts", description: "Apply percentage or cash discounts to cart lines." },
      { key: "pos.refunds", name: "Process Refunds", description: "Issue customer returns and refunds to original tender." },
      { key: "pos.price_override", name: "Price Overrides", description: "Manually adjust catalogue unit prices at the register." },
    ],
  },
  {
    module: "inventory",
    label: "Inventory & Stock",
    permissions: [
      { key: "inventory.view", name: "View Inventory & Batches", description: "Inspect current stock balances, FEFO expiries, and alerts." },
      { key: "inventory.manage", name: "Add & Edit Products", description: "Create catalogue items, retail barcodes, and supply prices." },
      { key: "inventory.labels", name: "Print Barcode Labels", description: "Batch generate and print 30-up/65-up sticky price labels." },
      { key: "inventory.adjust", name: "Stock Adjustments", description: "Record write-offs, breakages, stock takes, and counts." },
    ],
  },
  {
    module: "staff",
    label: "Staff & Shifts",
    permissions: [
      { key: "staff.view", name: "View Staff Roster", description: "Access staff member directory and branch assignments." },
      { key: "staff.manage", name: "Invite & Manage Staff", description: "Send team invitations and reassign store branches." },
      { key: "staff.pins", name: "Reset Cashier PINs", description: "Set or clear till unlock PINs for cashiers." },
      { key: "shifts.review", name: "Review Shift Cash-Ups", description: "Audit cashier float counts and approve cash variances." },
    ],
  },
  {
    module: "financials",
    label: "Financials & Settings",
    permissions: [
      { key: "reports.sales", name: "View Sales Reports", description: "Access daily sales summaries and gross turnover figures." },
      { key: "payouts.manage", name: "Manage Settlement Accounts", description: "Configure destination bank accounts and MoMo wallets." },
      { key: "compliance.manage", name: "KYC & Compliance", description: "Upload RGD certificates and director identification." },
      { key: "settings.tax", name: "Store & Tax Settings", description: "Configure GRA VAT rates, receipt headers, and branch profiles." },
    ],
  },
];

interface RoleRecord {
  id: string;
  name: string;
  description: string;
  scope: "business" | "branch";
  isSystem: boolean;
  userCount: number;
  permissions: string[];
}

const DEFAULT_ROLES: RoleRecord[] = [
  {
    id: "role-owner",
    name: "Owner",
    description: "Complete unrestricted business authority, ownership transfers, and compliance verification.",
    scope: "business",
    isSystem: true,
    userCount: 1,
    permissions: ["*"],
  },
  {
    id: "role-admin",
    name: "Business Administrator",
    description: "Operations lead with full access across all branches, settlements, and staff settings.",
    scope: "business",
    isSystem: true,
    userCount: 1,
    permissions: ["pos.*", "inventory.*", "staff.*", "financials.*"],
  },
  {
    id: "role-manager",
    name: "Manager",
    description: "Branch manager managing cashier shifts, blind cash-ups, inventory, and refunds.",
    scope: "branch",
    isSystem: true,
    userCount: 1,
    permissions: [
      "pos.sell",
      "pos.discounts",
      "pos.refunds",
      "pos.price_override",
      "inventory.view",
      "inventory.manage",
      "inventory.labels",
      "staff.view",
      "staff.pins",
      "shifts.review",
      "reports.sales",
    ],
  },
  {
    id: "role-cashier",
    name: "Cashier",
    description: "Register operator running the POS till, scanning barcodes, and float reconciliation.",
    scope: "branch",
    isSystem: true,
    userCount: 2,
    permissions: ["pos.sell", "inventory.view"],
  },
  {
    id: "role-stock-clerk",
    name: "Stock Clerk",
    description: "Receiving clerk handling supplier deliveries, batch expiries, and barcode printing.",
    scope: "branch",
    isSystem: true,
    userCount: 1,
    permissions: ["inventory.view", "inventory.manage", "inventory.labels"],
  },
];

type TModuleTab = "all" | "pos" | "inventory" | "staff" | "financials";

export interface RolesPermissionsViewProps {
  className?: string;
}

export function RolesPermissionsView({ className }: RolesPermissionsViewProps) {
  const [roles, setRoles] = useState<RoleRecord[]>(DEFAULT_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("role-manager");
  const [activeModuleTab, setActiveModuleTab] = useState<TModuleTab>("pos");
  const [searchQuery, setSearchQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"all" | "business" | "branch">("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputId = useId();

  // New Custom Role Modal
  const [newRoleModalOpen, setNewRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [newRoleScope, setNewRoleScope] = useState<"business" | "branch">("branch");
  const [baseRoleTemplate, setBaseRoleTemplate] = useState("role-cashier");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    const template = roles.find((r) => r.id === baseRoleTemplate);
    const newRole: RoleRecord = {
      id: `role-custom-${Date.now()}`,
      name: newRoleName,
      description: newRoleDescription || "Custom defined role position.",
      scope: newRoleScope,
      isSystem: false,
      userCount: 0,
      permissions: template ? [...template.permissions] : ["pos.sell"],
    };

    setRoles((prev) => [...prev, newRole]);
    setSelectedRoleId(newRole.id);
    setNewRoleModalOpen(false);
    showToast(`Role "${newRoleName}" created successfully`);
    setNewRoleName("");
    setNewRoleDescription("");
  };

  const handleTogglePermission = (permKey: string) => {
    if (selectedRole.isSystem) {
      showToast("System role permissions are protected and cannot be modified");
      return;
    }

    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== selectedRoleId) return r;
        const has = r.permissions.includes(permKey);
        const updated = has
          ? r.permissions.filter((p) => p !== permKey)
          : [...r.permissions, permKey];
        return { ...r, permissions: updated };
      })
    );
  };

  const hasPerm = (permKey: string) => {
    if (selectedRole.permissions.includes("*")) return true;
    const mod = permKey.split(".")[0];
    if (selectedRole.permissions.includes(`${mod}.*`)) return true;
    return selectedRole.permissions.includes(permKey);
  };

  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        role.name.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q);
      const matchesScope = scopeFilter === "all" || role.scope === scopeFilter;
      return matchesSearch && matchesScope;
    });
  }, [roles, searchQuery, scopeFilter]);

  const displayedGroups = useMemo(() => {
    if (activeModuleTab === "all") return PERMISSION_CATALOGUE;
    return PERMISSION_CATALOGUE.filter((g) => g.module === activeModuleTab);
  }, [activeModuleTab]);

  const totalAssignedStaff = roles.reduce((sum, r) => sum + r.userCount, 0);
  const customRoleCount = roles.filter((r) => !r.isSystem).length;

  return (
    <div className={cn("flex flex-col gap-6 w-full", className)}>
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Roles &amp; Permissions
        </h1>
        <p className="mt-1 text-sm text-muted">
          Configure system roles, build custom positions, and grant granular till and inventory authority.
        </p>
      </div>

      {/* KPI Cards: Matching reports / kpi-cards design */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Roles (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[1.25rem] bg-forest p-5 text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
          />
          <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">
            Store Roles
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {roles.length} roles defined
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-mint text-mint-ink">
              <ShieldCheck className="size-3" aria-hidden="true" />
              Role-based access control
            </span>
          </div>
        </div>

        {/* 2. Staff Coverage */}
        <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] dark:bg-card dark:border-border">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Staff Allocated
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {totalAssignedStaff} members
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-mint text-mint-ink">
              <UserCheck className="size-3" aria-hidden="true" />
              100% staff coverage
            </span>
          </div>
        </div>

        {/* 3. Custom Roles */}
        <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] dark:bg-card dark:border-border">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Custom Positions
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {customRoleCount} custom
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-[#fbefd6] text-[#b7791f]">
              <Sliders className="size-3" aria-hidden="true" />
              Tailored scopes
            </span>
          </div>
        </div>

        {/* 4. Permissions Catalogue */}
        <div className="flex flex-col justify-between rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] dark:bg-card dark:border-border">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Permissions Catalogue
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              16 permissions
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
              4 core modules
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar: Search, Filter & Buttons beside search (inventory pattern) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search Input - fills remaining space */}
        <div className="relative min-w-[240px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roles by title or capability…"
            className="h-11 w-full min-w-0 rounded-full border border-charcoal/15 bg-white pr-4 pl-10 text-sm text-ink placeholder:text-muted/70 outline-none transition-all focus:border-ink focus:shadow-xs sm:text-base dark:bg-card dark:border-border dark:text-foreground"
          />
        </div>

        {/* Filters and Buttons beside Search */}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end">
          <div className="seg">
            <button
              type="button"
              onClick={() => setScopeFilter("all")}
              className={cn(scopeFilter === "all" && "on")}
            >
              All scopes
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter("business")}
              className={cn(scopeFilter === "business" && "on")}
            >
              Business
            </button>
            <button
              type="button"
              onClick={() => setScopeFilter("branch")}
              className={cn(scopeFilter === "branch" && "on")}
            >
              Branch
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewRoleModalOpen(true)}
            className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Create custom role</span>
          </button>

          <Link
            href={ROUTES.STAFF}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <Users className="size-3.5 text-green" aria-hidden="true" />
            <span>Staff list</span>
          </Link>
        </div>
      </div>

      {/* Main Grid: Roles List (Left) and Configurable Permissions Matrix (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
        {/* Roles List - "fix roles cards" */}
        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted px-1">
            Store Roles ({filteredRoles.length})
          </p>

          <div className="flex flex-col gap-2.5">
            {filteredRoles.map((role) => {
              const active = role.id === selectedRoleId;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={cn(
                    "text-left p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden",
                    active
                      ? "bg-forest text-white border-charcoal shadow-[4px_4px_0_var(--accent)]"
                      : "bg-white text-charcoal border-stone/15 hover:border-charcoal/30 shadow-xs dark:bg-card dark:text-foreground dark:border-border",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <b className="font-heading text-base font-bold leading-tight truncate">
                      {role.name}
                    </b>
                    {role.isSystem ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full",
                          active
                            ? "bg-white/15 text-white"
                            : "bg-stone/10 text-stone dark:bg-muted dark:text-foreground",
                        )}
                      >
                        <Lock className="size-2.5" />
                        <span>System</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent text-white">
                        Custom
                      </span>
                    )}
                  </div>

                  <p
                    className={cn(
                      "text-xs leading-normal mt-1.5 line-clamp-2",
                      active ? "text-[#cfe0d6]" : "text-stone dark:text-muted-foreground",
                    )}
                  >
                    {role.description}
                  </p>

                  <div
                    className={cn(
                      "mt-3 pt-2.5 border-t flex items-center justify-between text-[11px] font-medium",
                      active ? "border-white/15 text-[#cfe0d6]" : "border-stone/10 dark:border-border text-stone",
                    )}
                  >
                    <span className="capitalize">{role.scope} Scope</span>
                    <span className="flex items-center gap-1 font-semibold">
                      <Users className="size-3" />
                      <span>{role.userCount} assigned</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Permissions Configuration Card with Tabbed Sections: "the configurtarble role is too ling, use tabbed sections" */}
        <section className="card p-5 sm:p-6 flex flex-col gap-5" id="permissions-panel">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-stone/15 dark:border-border">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-xl font-bold text-ink">
                  {selectedRole.name}
                </h2>
                {selectedRole.isSystem ? (
                  <span className="chip chip-neutral">
                    System Protected
                  </span>
                ) : (
                  <span className="chip chip-ok">
                    Custom Configurable
                  </span>
                )}
              </div>
              <p className="text-xs text-muted mt-1 max-w-xl">
                {selectedRole.description}
              </p>
            </div>

            {!selectedRole.isSystem && (
              <button
                type="button"
                onClick={() => {
                  setRoles((prev) => prev.filter((r) => r.id !== selectedRole.id));
                  setSelectedRoleId("role-cashier");
                  showToast(`Role "${selectedRole.name}" deleted`);
                }}
                className="btn btn-sm btn-ghost text-red-600 hover:text-red-700 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1"
              >
                <Trash2 className="size-3.5" />
                <span>Delete role</span>
              </button>
            )}
          </div>

          {selectedRole.isSystem && (
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/10 p-3.5 text-xs text-blue-900 dark:text-blue-300">
              <Info className="size-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <strong className="font-bold">System Default Role:</strong> Permissions on system roles ensure regulatory and security compliance. To customize specific permissions, click &ldquo;Create custom role&rdquo; to branch off this profile.
              </div>
            </div>
          )}

          {/* TABBED SECTIONS for configurable permissions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Permission Modules
              </span>
              <span className="text-xs text-muted">
                {selectedRole.permissions.includes("*")
                  ? "All capabilities granted"
                  : `${selectedRole.permissions.length} active permissions`}
              </span>
            </div>

            <div className="seg w-full flex flex-wrap" id="permission-tabs">
              <button
                type="button"
                onClick={() => setActiveModuleTab("pos")}
                className={cn("flex-1", activeModuleTab === "pos" && "on")}
              >
                Point of Sale
              </button>
              <button
                type="button"
                onClick={() => setActiveModuleTab("inventory")}
                className={cn("flex-1", activeModuleTab === "inventory" && "on")}
              >
                Inventory &amp; Stock
              </button>
              <button
                type="button"
                onClick={() => setActiveModuleTab("staff")}
                className={cn("flex-1", activeModuleTab === "staff" && "on")}
              >
                Staff &amp; Shifts
              </button>
              <button
                type="button"
                onClick={() => setActiveModuleTab("financials")}
                className={cn("flex-1", activeModuleTab === "financials" && "on")}
              >
                Financials
              </button>
              <button
                type="button"
                onClick={() => setActiveModuleTab("all")}
                className={cn("flex-1", activeModuleTab === "all" && "on")}
              >
                View all
              </button>
            </div>
          </div>

          {/* Active Module Permissions Table / List - scrollable when View all is active */}
          <div
            className={cn(
              "flex flex-col gap-5",
              activeModuleTab === "all" &&
                "max-h-[480px] overflow-y-auto pr-2 overscroll-contain scroll-smooth",
            )}
          >
            {displayedGroups.map((group) => (
              <div key={group.module} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-sm text-ink flex items-center gap-1.5">
                    <ShieldCheck className="size-4 text-accent" />
                    <span>{group.label}</span>
                  </h3>
                  <span className="text-[11px] text-muted">
                    {group.permissions.filter((p) => hasPerm(p.key)).length} of {group.permissions.length} granted
                  </span>
                </div>

                <div className="divide-y divide-stone/10 dark:divide-border rounded-xl border border-stone/15 dark:border-border overflow-hidden bg-sand/30 dark:bg-muted/10">
                  {group.permissions.map((perm) => {
                    const active = hasPerm(perm.key);
                    return (
                      <div
                        key={perm.key}
                        onClick={() => handleTogglePermission(perm.key)}
                        className={cn(
                          "p-3.5 flex items-start justify-between gap-4 transition-colors",
                          !selectedRole.isSystem && "cursor-pointer hover:bg-white dark:hover:bg-muted/30",
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-xs text-charcoal dark:text-foreground leading-tight">
                            {perm.name}
                          </p>
                          <p className="text-[11px] text-stone dark:text-muted-foreground mt-0.5">
                            {perm.description}
                          </p>
                          <code className="text-[10px] text-stone/70 dark:text-muted-foreground/70 font-mono mt-1 block">
                            {perm.key}
                          </code>
                        </div>

                        {/* Toggle Checkbox */}
                        <div
                          className={cn(
                            "size-5 rounded-md border-[1.5px] grid place-items-center shrink-0 transition-colors mt-0.5",
                            active
                              ? "bg-accent border-accent text-white"
                              : "border-stone/30 dark:border-border bg-white dark:bg-card text-transparent",
                          )}
                        >
                          <Check className="size-3.5 stroke-[3]" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Create Custom Role Modal */}
      {newRoleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-card border border-stone/20 dark:border-border p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-stone/15 dark:border-border">
              <div>
                <h3 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                  Create Custom Role
                </h3>
                <p className="text-xs text-stone dark:text-muted-foreground mt-0.5">
                  Define a tailored position with granular permissions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewRoleModalOpen(false)}
                className="size-8 rounded-lg grid place-items-center text-stone hover:bg-stone/10 dark:hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="mt-4 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. Senior Shift Supervisor"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Role Scope
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewRoleScope("branch")}
                    className={cn(
                      "p-2.5 rounded-xl border text-xs font-bold text-left",
                      newRoleScope === "branch"
                        ? "border-charcoal bg-white shadow-xs dark:bg-muted"
                        : "border-stone/20 bg-stone/5 text-stone dark:border-border",
                    )}
                  >
                    Branch Scope
                    <span className="block text-[10px] font-normal text-stone mt-0.5">
                      Limited to designated branch
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewRoleScope("business")}
                    className={cn(
                      "p-2.5 rounded-xl border text-xs font-bold text-left",
                      newRoleScope === "business"
                        ? "border-charcoal bg-white shadow-xs dark:bg-muted"
                        : "border-stone/20 bg-stone/5 text-stone dark:border-border",
                    )}
                  >
                    Business Scope
                    <span className="block text-[10px] font-normal text-stone mt-0.5">
                      Store-wide across all outlets
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Base Template
                </label>
                <select
                  value={baseRoleTemplate}
                  onChange={(e) => setBaseRoleTemplate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none cursor-pointer"
                >
                  <option value="role-cashier">Start from Cashier template</option>
                  <option value="role-manager">Start from Manager template</option>
                  <option value="role-stock-clerk">Start from Stock Clerk template</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newRoleDescription}
                  onChange={(e) => setNewRoleDescription(e.target.value)}
                  placeholder="Outline responsibilities and till access expectations…"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none focus:border-accent"
                />
              </div>

              <div className="mt-2 pt-4 border-t border-stone/15 dark:border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewRoleModalOpen(false)}
                  className="btn btn-sm btn-ghost text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-sm btn-primary text-xs"
                >
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
