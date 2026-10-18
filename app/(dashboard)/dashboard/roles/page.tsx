"use client";

import {
  CheckCircle2,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useId, useMemo, useState } from "react";

import { Eyebrow } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminRolesQuery,
  useCreateAdminRoleMutation,
  useDeleteAdminRoleMutation,
} from "@/hooks/use-admin";
import { describeRequestError, ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export interface RoleRecord {
  id: string;
  name: string;
  description: string;
  scope: "business" | "branch";
  isSystem: boolean;
  userCount: number;
  permissions: string[];
  capabilitiesPreview: string[];
}

export const INITIAL_ROLES: RoleRecord[] = [
  {
    id: "role-owner",
    name: "Owner",
    description: "Complete unrestricted business authority, ownership transfers, and compliance verification.",
    scope: "business",
    isSystem: true,
    userCount: 0,
    permissions: ["*"],
    capabilitiesPreview: ["Full Authority", "Payouts & Settlements", "Compliance Filing", "System Overrides"],
  },
  {
    id: "role-admin",
    name: "Business Administrator",
    description: "Operations lead with full access across all branches, settlements, and staff settings.",
    scope: "business",
    isSystem: true,
    userCount: 0,
    permissions: ["pos.*", "inventory.*", "staff.*", "financials.*"],
    capabilitiesPreview: ["Multi-Branch Mgmt", "Staff Allocation", "FEFO Inventory", "Sales Reports"],
  },
  {
    id: "role-manager",
    name: "Manager",
    description: "Branch manager overseeing cashier shifts, blind cash-ups, inventory, and refunds.",
    scope: "branch",
    isSystem: true,
    userCount: 0,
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
    capabilitiesPreview: ["Till Sales", "Blind Cash-Ups", "Price Overrides", "Stock Adjustments"],
  },
  {
    id: "role-cashier",
    name: "Cashier",
    description: "Register operator running the POS till, scanning barcodes, and float reconciliation.",
    scope: "branch",
    isSystem: true,
    userCount: 0,
    permissions: ["pos.sell", "inventory.view"],
    capabilitiesPreview: ["Point of Sale Checkout", "Barcode Scanning", "Shift Float Cash-Up"],
  },
  {
    id: "role-stock-clerk",
    name: "Stock Clerk",
    description: "Receiving clerk handling supplier deliveries, batch expiries, and barcode printing.",
    scope: "branch",
    isSystem: true,
    userCount: 0,
    permissions: ["inventory.view", "inventory.manage", "inventory.labels"],
    capabilitiesPreview: ["Receive Stock", "Expiry Tracking", "Sticky Label Printing"],
  },
];

export default function RolesPage() {
  const adminRolesQuery = useAdminRolesQuery();
  const createRoleMutation = useCreateAdminRoleMutation();
  const deleteRoleMutation = useDeleteAdminRoleMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"all" | "business" | "branch">("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputId = useId();

  // Create Custom Role Modal
  const [newRoleModalOpen, setNewRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [newRoleScope, setNewRoleScope] = useState<"business" | "branch">("branch");
  const [baseRoleTemplate, setBaseRoleTemplate] = useState("role-cashier");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const roles: RoleRecord[] = useMemo(() => {
    if (!adminRolesQuery.data || !Array.isArray(adminRolesQuery.data) || adminRolesQuery.data.length === 0) {
      return INITIAL_ROLES;
    }
    return (adminRolesQuery.data as any[]).map((r) => {
      const perms: string[] = Array.isArray(r.permissions)
        ? r.permissions.map((p: any) => (typeof p === "string" ? p : p.permission ?? p.key ?? ""))
        : [];
      return {
        id: String(r.id),
        name: String(r.name),
        description: String(r.description || "Custom defined role position."),
        scope: r.scope === "branch" ? "branch" : "business",
        isSystem: Boolean(r.is_system),
        userCount: Number(r.user_count ?? r.members_count ?? 0),
        permissions: perms,
        capabilitiesPreview: perms.length > 0 ? perms.slice(0, 3) : ["Till Operations"],
      };
    });
  }, [adminRolesQuery.data]);

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    const template = roles.find((r) => r.id === baseRoleTemplate);
    try {
      await createRoleMutation.mutateAsync({
        name: newRoleName.trim(),
        description: newRoleDescription.trim() || undefined,
        permissions: template?.permissions && template.permissions.length > 0 ? template.permissions : ["pos.sell"],
        copy_from_role_id: template?.isSystem ? undefined : template?.id,
      });
      setNewRoleModalOpen(false);
      showToast(`Role "${newRoleName}" created successfully`);
      setNewRoleName("");
      setNewRoleDescription("");
    } catch (error) {
      const msg = describeRequestError(error);
      showToast(msg || "Failed to create custom role");
    }
  };

  const handleDeleteRole = async (id: string, name: string) => {
    try {
      await deleteRoleMutation.mutateAsync(id);
      showToast(`Role "${name}" deleted`);
    } catch (error) {
      const msg = describeRequestError(error);
      showToast(msg || `Failed to delete role "${name}"`);
    }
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

  const totalAssignedStaff = roles.reduce((sum, r) => sum + r.userCount, 0);
  const customRoleCount = roles.filter((r) => !r.isSystem).length;

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-1">
        <Eyebrow className="text-ember">Staff &amp; Roles</Eyebrow>
        <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl text-charcoal dark:text-foreground">
          Store Roles
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-[0.9375rem]">
          Manage employee position titles, user assignments, store scope (business-wide or branch-level), and role templates.
        </p>
      </div>

      {/* KPI Cards: Following barcode & label / reports card design */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Roles (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-forest p-5 text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)] sm:p-6 flex flex-col justify-between">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
          />
          <div>
            <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">
              Defined Roles
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight">
              {roles.length} roles
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Role-based access control
            </span>
          </div>
        </div>

        {/* 2. Staff Coverage */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Staff Allocated
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {totalAssignedStaff} members
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <UserCheck className="size-3.5" aria-hidden="true" />
              100% staff coverage
            </span>
          </div>
        </div>

        {/* 3. Custom Positions */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Custom Positions
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {customRoleCount} custom
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-[#fbefd6] text-[#b7791f]">
              <Sliders className="size-3.5" aria-hidden="true" />
              Tailored scopes
            </span>
          </div>
        </div>

        {/* 4. Permissions Matrix */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Permissions Mapped
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              16 capabilities
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <Link
              href={ROUTES.PERMISSIONS}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground hover:bg-stone/20 transition-colors"
            >
              <span>View matrix</span> &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Toolbar: Outside of card on the page background */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search Input - fills remaining space */}
        <div className="relative min-w-60 flex-1">
          <Input
            id={searchInputId}
            type="search"
            leftIcon={<Search className="size-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roles by title or capability…"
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

          <Button
            type="button"
            variant="forest"
            size="sm"
            onClick={() => setNewRoleModalOpen(true)}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Create custom role</span>
          </Button>

          <ButtonLink
            href={ROUTES.PERMISSIONS}
            variant="outline"
            size="sm"
          >
            <ShieldCheck className="size-3.5 text-green" aria-hidden="true" />
            <span>Permissions matrix</span>
          </ButtonLink>

          <ButtonLink
            href={ROUTES.STAFF}
            variant="outline"
            size="sm"
          >
            <Users className="size-3.5 text-green" aria-hidden="true" />
            <span>Staff list</span>
          </ButtonLink>
        </div>
      </div>

      {/* Grid of Role Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRoles.map((role) => (
          <div
            key={role.id}
            className="rounded-[1.5rem] border border-stone/15 bg-white p-5 shadow-xs dark:bg-card dark:border-border flex flex-col justify-between hover:border-charcoal/30 transition-all hover:-translate-y-0.5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                    {role.name}
                  </h3>
                  <span className="text-[11px] text-stone dark:text-muted-foreground capitalize">
                    {role.scope} Scope
                  </span>
                </div>
                {role.isSystem ? (
                  <span className="chip chip-neutral font-bold inline-flex items-center gap-1">
                    <Lock className="size-2.5" />
                    <span>System</span>
                  </span>
                ) : (
                  <span className="chip chip-ok font-bold">
                    Custom
                  </span>
                )}
              </div>

              <p className="text-xs text-stone dark:text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                {role.description}
              </p>

              <div className="mt-4 pt-3 border-t border-stone/10 dark:border-border">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block mb-1.5">
                  Key Capabilities
                </span>
                <div className="flex flex-wrap gap-1">
                  {role.capabilitiesPreview.map((cap) => (
                    <span
                      key={cap}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-sand/60 dark:bg-muted/40 text-charcoal dark:text-foreground"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-stone/10 dark:border-border flex items-center justify-between">
              <span className="text-xs text-stone dark:text-muted-foreground flex items-center gap-1 font-medium">
                <Users className="size-3.5" />
                <span>{role.userCount} assigned</span>
              </span>

              <div className="flex items-center gap-1.5">
                <ButtonLink
                  href={`${ROUTES.PERMISSIONS}?role=${role.id}`}
                  variant="outline"
                  size="sm"
                  className="text-xs font-bold"
                >
                  Permissions &rarr;
                </ButtonLink>
                {!role.isSystem && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRole(role.id, role.name)}
                    className="size-7 rounded-lg grid place-items-center text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Delete role"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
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
                <Input
                  type="text"
                  required
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. Senior Shift Supervisor"
                  className="h-10 text-xs"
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
                <Select
                  value={baseRoleTemplate}
                  onValueChange={(val) => val && setBaseRoleTemplate(val)}
                >
                  <SelectTrigger size="sm">
                    <SelectValue placeholder="Base template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="role-cashier">Start from Cashier template</SelectItem>
                    <SelectItem value="role-manager">Start from Manager template</SelectItem>
                    <SelectItem value="role-stock-clerk">Start from Stock Clerk template</SelectItem>
                  </SelectContent>
                </Select>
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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setNewRoleModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="forest"
                  size="sm"
                >
                  Create Role
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
