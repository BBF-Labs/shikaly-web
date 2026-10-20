"use client";

import {
  Calendar,
  CheckCircle2,
  KeyRound,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useId, useMemo, useState } from "react";

import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import type { TMembershipRole } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StaffMember {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: string;
  branch: string;
  pinSet: boolean;
  status: "active" | "invited";
  joinedDate: string;
}

export interface StaffMembersViewProps {
  currentRole?: TMembershipRole;
  members?: StaffMember[];
  className?: string;
}

export function StaffMembersView({
  currentRole = "owner",
  members: membersProp = [],
  className,
}: StaffMembersViewProps) {
  const { hasDrawerShifts } = useBusinessCapabilities();
  const [members, setMembers] = useState<StaffMember[]>(membersProp);
  const [searchQuery, setSearchQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (membersProp) {
      setMembers(membersProp);
    }
  }, [membersProp]);

  const searchInputId = useId();

  // Invite Modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviteRole, setInviteRole] = useState("Cashier");
  const [inviteBranch, setInviteBranch] = useState("Osu Main");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitePhone.trim() || !inviteName.trim()) return;

    const newMember: StaffMember = {
      id: `staff-${Date.now()}`,
      name: inviteName,
      phone: invitePhone,
      role: inviteRole,
      branch: inviteBranch,
      pinSet: false,
      status: "invited",
      joinedDate: "Today",
    };

    setMembers((prev) => [newMember, ...prev]);
    setInviteModalOpen(false);
    showToast(`Invitation sent to ${inviteName} (${invitePhone})`);
    setInviteName("");
    setInvitePhone("");
  };

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        m.role.toLowerCase().includes(q);
      const matchesBranch = branchFilter === "all" || m.branch === branchFilter;
      return matchesSearch && matchesBranch;
    });
  }, [members, searchQuery, branchFilter]);

  const activeCashiers = members.filter((m) => m.role === "Cashier" && m.status === "active").length;
  const pinsConfigured = members.filter((m) => m.pinSet).length;
  const pendingInvites = members.filter((m) => m.status === "invited").length;

  const uniqueBranches = useMemo(() => {
    return Array.from(new Set(members.map((m) => m.branch).filter(Boolean)));
  }, [members]);

  const columns: ColumnDef<StaffMember>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Staff Member",
        accessorKey: "name",
        sortable: true,
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-ink dark:text-foreground">{row.name}</div>
            <div className="mono text-xs text-muted dark:text-muted-foreground flex items-center gap-1 mt-0.5">
              <Phone className="size-3" />
              <span>{row.phone}</span>
            </div>
          </div>
        ),
      },
      {
        id: "role",
        header: "Role",
        accessorKey: "role",
        sortable: true,
        cell: ({ row }) => (
          <span className="chip chip-neutral font-semibold">
            {row.role}
          </span>
        ),
      },
      {
        id: "branch",
        header: "Branch",
        accessorKey: "branch",
        sortable: true,
        cell: ({ row }) => (
          <span className="text-ink dark:text-foreground font-medium">{row.branch}</span>
        ),
      },
      {
        id: "pinSet",
        header: "Kiosk PIN",
        className: "text-center",
        headerClassName: "text-center",
        cell: ({ row }) =>
          row.pinSet ? (
            <span className="chip chip-ok inline-flex items-center gap-1">
              <CheckCircle2 className="size-3" />
              <span>Configured</span>
            </span>
          ) : (
            <span className="chip chip-warn">Not set</span>
          ),
      },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        sortable: true,
        cell: ({ row }) =>
          row.status === "active" ? (
            <span className="chip chip-ok">Active</span>
          ) : (
            <span className="chip chip-neutral">Invited</span>
          ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        className: "text-right",
        headerClassName: "text-right",
        cell: ({ row: member }) => (
          <div className="flex items-center justify-end">
            {/* Desktop inline action buttons */}
            <div className="hidden sm:flex items-center gap-1.5">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => {
                  setMembers((prev) =>
                    prev.map((m) =>
                      m.id === member.id ? { ...m, pinSet: !m.pinSet } : m
                    )
                  );
                  showToast(`PIN reset triggered for ${member.name}`);
                }}
              >
                {member.pinSet ? "Reset PIN" : "Setup PIN"}
              </Button>
            </div>

            {/* Mobile dropdown action menu */}
            <div className="sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="size-8 text-stone hover:text-charcoal"
                      aria-label={`Actions for ${member.name}`}
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => {
                      setMembers((prev) =>
                        prev.map((m) =>
                          m.id === member.id ? { ...m, pinSet: !m.pinSet } : m
                        )
                      );
                      showToast(`PIN reset triggered for ${member.name}`);
                    }}
                  >
                    <KeyRound className="size-3.5 mr-2" />
                    <span>{member.pinSet ? "Reset PIN" : "Setup PIN"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className={cn("flex flex-col gap-6 w-full", className)}>
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Staff Members
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your store personnel, cashier till unlock PINs, branch allocations, and invitations.
        </p>
      </div>

      {/* KPI Cards: Following reports page / kpi-cards design */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Team (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[12px] bg-forest p-5 text-white shadow-xs sm:p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
          />
          <div>
            <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">
              Total Team
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {members.length} members
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-mint text-mint-ink">
              <Users className="size-3" aria-hidden="true" />
              {uniqueBranches.length > 0
                ? `Across ${uniqueBranches.length} ${uniqueBranches.length === 1 ? "branch" : "branches"}`
                : "No branches assigned"}
            </span>
          </div>
        </div>

        {/* 2. Cashiers on Duty */}
        <div className="flex flex-col justify-between rounded-[12px] border-[1.5px] border-border bg-white dark:bg-card p-5 shadow-xs sm:p-6 transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Cashiers on Duty
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {activeCashiers} active
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-mint text-mint-ink">
              <UserCheck className="size-3" aria-hidden="true" />
              All tills staffed
            </span>
          </div>
        </div>

        {/* 3. Cashier PINs Set */}
        <div className="flex flex-col justify-between rounded-[12px] border-[1.5px] border-border bg-white dark:bg-card p-5 shadow-xs sm:p-6 transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Cashier PINs Set
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {pinsConfigured} / {members.length}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-[#fbefd6] text-[#b7791f]">
              <KeyRound className="size-3" aria-hidden="true" />
              Kiosk lock active
            </span>
          </div>
        </div>

        {/* 4. Pending Invites */}
        <div className="flex flex-col justify-between rounded-[12px] border-[1.5px] border-border bg-white dark:bg-card p-5 shadow-xs sm:p-6 transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Pending Invites
            </div>
            <div className="mt-2 font-display text-2xl font-extrabold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {pendingInvites} pending
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
              <ShieldAlert className="size-3" aria-hidden="true" />
              Awaiting SMS code
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar: Following Inventory page pattern */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search Input - fills remaining space */}
        <div className="min-w-60 flex-1">
          <Input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff by name, role or phone…"
            leftIcon={<Search className="size-4" />}
          />
        </div>

        {/* Filters and Action Buttons beside Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg max-w-full overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setBranchFilter("all")}
              className={cn(branchFilter === "all" && "on")}
            >
              All branches
            </button>
            {uniqueBranches.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBranchFilter(b)}
                className={cn(branchFilter === b && "on")}
              >
                {b}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="forest"
            size="sm"
            onClick={() => setInviteModalOpen(true)}
          >
            <UserPlus className="size-3.5" aria-hidden="true" />
            <span>Invite staff</span>
          </Button>

          <ButtonLink href={ROUTES.ROLES} size="sm" variant="outline" className="gap-1.5">
            <Shield className="size-3.5 text-green" aria-hidden="true" />
            <span>Roles</span>
          </ButtonLink>

          <ButtonLink href={ROUTES.PERMISSIONS} size="sm" variant="outline" className="gap-1.5">
            <ShieldCheck className="size-3.5 text-green" aria-hidden="true" />
            <span>Permissions</span>
          </ButtonLink>

          {hasDrawerShifts && (
            <ButtonLink href={ROUTES.SHIFTS} size="sm" variant="outline" className="gap-1.5">
              <Calendar className="size-3.5 text-green" aria-hidden="true" />
              <span>Shifts</span>
            </ButtonLink>
          )}
        </div>
      </div>

      {/* Staff Roster DataTable: Component UI Table */}
      <DataTable<StaffMember>
        columns={columns}
        data={filteredMembers}
        emptyTitle="No staff members found"
        emptyDescription={`No personnel matching "${searchQuery}". Try another name or branch filter.`}
        emptyIcon={<Users className="size-7" />}
        pageSize={15}
      />

      {/* Invite Staff Modal */}
      <Dialog open={inviteModalOpen} onOpenChange={setInviteModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
              Invite Staff Member
            </DialogTitle>
            <DialogDescription className="text-xs text-stone dark:text-muted-foreground">
              Sends an instant invitation with cashier till access.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSendInvite} className="mt-2 flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                Full Name
              </label>
              <Input
                size="sm"
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Ama Darko"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                Phone Number (Ghana Mobile)
              </label>
              <Input
                size="sm"
                required
                value={invitePhone}
                onChange={(e) => setInvitePhone(e.target.value)}
                placeholder="+233 24 000 0000"
                className="font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Store Role
                </label>
                <Select
                  value={inviteRole}
                  onValueChange={(val) => val && setInviteRole(val)}
                >
                  <SelectTrigger size="sm">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cashier">Cashier</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="Stock Clerk">Stock Clerk</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Assigned Branch
                </label>
                <Select
                  value={inviteBranch}
                  onValueChange={(val) => val && setInviteBranch(val)}
                >
                  <SelectTrigger size="sm">
                    <SelectValue placeholder="Branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueBranches.length > 0 ? (
                      uniqueBranches.map((b) => (
                        <SelectItem key={b} value={b}>{b}</SelectItem>
                      ))
                    ) : (
                      <SelectItem value="Main Branch">Main Branch</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-2 pt-4 border-t border-stone/15 dark:border-border flex items-center justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setInviteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                size="sm"
              >
                Send Invitation
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
