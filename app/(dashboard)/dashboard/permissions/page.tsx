"use client";

import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  DollarSign,
  HelpCircle,
  Lock,
  Package,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useId, useMemo, useState } from "react";

import { Eyebrow } from "@/components/auth";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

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

  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [simRole, setSimRole] = useState<"owner" | "admin" | "manager" | "cashier" | "stockClerk">("cashier");

  const searchInputId = useId();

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
        selectedRole === "all" || perm.roles[selectedRole as keyof typeof perm.roles];

      return matchesSearch && matchesModule && matchesRole;
    });
  }, [searchQuery, selectedModule, selectedRole]);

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
        <div className="relative min-w-[240px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone dark:text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search permissions by name, key or description…"
            className="h-11 w-full min-w-0 rounded-full border border-charcoal/15 bg-white pr-4 pl-10 text-sm text-charcoal placeholder:text-stone/70 outline-none transition-all focus:border-charcoal focus:ring-1 focus:ring-charcoal dark:bg-card dark:border-border dark:text-foreground"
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

          <Link
            href={ROUTES.ROLES}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <Shield className="size-3.5 text-green" aria-hidden="true" />
            <span>Manage roles</span>
          </Link>

          <Link
            href={ROUTES.STAFF}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <Users className="size-3.5 text-green" aria-hidden="true" />
            <span>Staff roster</span>
          </Link>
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

      {/* ONLY thing in a card is the table: Scrollable container for View All */}
      <section className="card overflow-hidden" id="permissions-matrix">
        <div className="max-h-[540px] overflow-y-auto overflow-x-auto">
          <table className="tbl w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-sand/30 dark:bg-muted/80 backdrop-blur-xs">
              <tr>
                <th scope="col" className="w-[38%] min-w-[280px]">
                  Capability &amp; Description
                </th>
                <th scope="col" className="text-center w-[12%] min-w-[90px]">
                  Module
                </th>
                <th scope="col" className="text-center w-[10%] min-w-[90px]">
                  Risk
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-[70px]",
                    selectedRole === "owner" && "bg-forest/10 font-bold"
                  )}
                >
                  Owner
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-[70px]",
                    selectedRole === "admin" && "bg-forest/10 font-bold"
                  )}
                >
                  Admin
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-[70px]",
                    selectedRole === "manager" && "bg-forest/10 font-bold"
                  )}
                >
                  Manager
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-[70px]",
                    selectedRole === "cashier" && "bg-forest/10 font-bold"
                  )}
                >
                  Cashier
                </th>
                <th
                  scope="col"
                  className={cn(
                    "text-center min-w-[70px]",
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
                      <div className="mono text-[11px] text-stone/80 dark:text-muted-foreground/80 mt-1">
                        <code>{perm.key}</code>
                      </div>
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
                          <Check className="size-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5",
                        selectedRole === "admin" && "bg-forest/5"
                      )}
                    >
                      {perm.roles.admin ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5",
                        selectedRole === "manager" && "bg-forest/5"
                      )}
                    >
                      {perm.roles.manager ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5",
                        selectedRole === "cashier" && "bg-forest/5"
                      )}
                    >
                      {perm.roles.cashier ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-stone/10 text-stone/50 dark:bg-muted dark:text-muted-foreground/40">
                          <X className="size-3" />
                        </span>
                      )}
                    </td>

                    <td
                      className={cn(
                        "text-center py-3.5",
                        selectedRole === "stockClerk" && "bg-forest/5"
                      )}
                    >
                      {perm.roles.stockClerk ? (
                        <span className="inline-grid place-items-center size-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Check className="size-3.5 stroke-[3]" />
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
      </section>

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
                <select
                  value={simRole}
                  onChange={(e) => setSimRole(e.target.value as typeof simRole)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none focus:border-accent font-semibold"
                >
                  <option value="owner">Owner (Full Authority)</option>
                  <option value="admin">Business Administrator</option>
                  <option value="manager">Manager</option>
                  <option value="cashier">Cashier</option>
                  <option value="stockClerk">Stock Clerk</option>
                </select>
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
                          <div className="text-[10px] text-stone dark:text-muted-foreground">
                            {p.key}
                          </div>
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
                <button
                  type="button"
                  onClick={() => setSimulatorOpen(false)}
                  className="btn btn-sm btn-primary"
                >
                  Done
                </button>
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
