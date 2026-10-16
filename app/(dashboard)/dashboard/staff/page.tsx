"use client";

import {
  Calendar,
  CheckCircle2,
  KeyRound,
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

import { Eyebrow } from "@/components/auth";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { TMembershipRole } from "@/interface";
import { ROUTES, useScopeStore } from "@/lib";
import { cn } from "@/lib/utils";

export interface StaffMember {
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

const INITIAL_MEMBERS: StaffMember[] = [
  {
    id: "staff-1",
    name: "Kwesi Boateng",
    phone: "+233 24 123 4567",
    email: "kwesi.b@medplus.com.gh",
    role: "Manager",
    branch: "Osu Main",
    pinSet: true,
    status: "active",
    joinedDate: "12 Aug 2026",
  },
  {
    id: "staff-2",
    name: "Efua Asante",
    phone: "+233 20 987 6543",
    role: "Cashier",
    branch: "Osu Main",
    pinSet: true,
    status: "active",
    joinedDate: "01 Sep 2026",
  },
  {
    id: "staff-3",
    name: "Yaw Owusu",
    phone: "+233 55 432 1098",
    role: "Cashier",
    branch: "Spintex Branch",
    pinSet: true,
    status: "active",
    joinedDate: "15 Sep 2026",
  },
  {
    id: "staff-4",
    name: "Abena Mansa",
    phone: "+233 27 555 1234",
    role: "Stock Clerk",
    branch: "Osu Main",
    pinSet: false,
    status: "invited",
    joinedDate: "Just now",
  },
];

export default function StaffPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const currentRole = membership?.role ?? "owner";

  const [members, setMembers] = useState<StaffMember[]>(INITIAL_MEMBERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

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

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Page Header matching barcode/labels workspace */}
      <div className="flex flex-col gap-1">
        <Eyebrow className="text-ember">Staff &amp; Roles</Eyebrow>
        <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl text-charcoal dark:text-foreground">
          Staff Members
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-[0.9375rem]">
          Manage your store personnel, cashier till unlock PINs, branch allocations, and invitations.
        </p>
      </div>

      {/* KPI Cards: Following barcode & label / reports page card design */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Team (Dark hero card with accent ring) */}
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-forest p-5 text-white shadow-[3px_3px_0_var(--color-charcoal,#10251b)] sm:p-6 flex flex-col justify-between">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border-2 border-ember opacity-80"
          />
          <div>
            <div className="text-xs font-semibold tracking-wide text-forest-muted uppercase">
              Total Team
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight">
              {members.length} members
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <Users className="size-3.5" aria-hidden="true" />
              Across 2 branches
            </span>
          </div>
        </div>

        {/* 2. Cashiers on Duty */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Cashiers on Duty
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {activeCashiers} active
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-mint text-mint-ink">
              <UserCheck className="size-3.5" aria-hidden="true" />
              All tills staffed
            </span>
          </div>
        </div>

        {/* 3. Cashier PINs Set */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Cashier PINs Set
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {pinsConfigured} / {members.length}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-[#fbefd6] text-[#b7791f]">
              <KeyRound className="size-3.5" aria-hidden="true" />
              Kiosk lock active
            </span>
          </div>
        </div>

        {/* 4. Pending Invites */}
        <div className="rounded-[1.75rem] border border-stone/15 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6 dark:bg-card dark:border-border flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold tracking-wide text-stone uppercase dark:text-muted-foreground">
              Pending Invites
            </div>
            <div className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal dark:text-foreground">
              {pendingInvites} pending
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
              <ShieldAlert className="size-3.5" aria-hidden="true" />
              Awaiting SMS code
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar: Outside of cards, on the page background */}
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
            placeholder="Search staff by name, role or phone…"
            className="h-11 w-full min-w-0 rounded-full border border-charcoal/15 bg-white pr-4 pl-10 text-sm text-charcoal placeholder:text-stone/70 outline-none transition-all focus:border-charcoal focus:ring-1 focus:ring-charcoal dark:bg-card dark:border-border dark:text-foreground"
          />
        </div>

        {/* Filters and Buttons beside Search */}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end">
          <div className="seg">
            <button
              type="button"
              onClick={() => setBranchFilter("all")}
              className={cn(branchFilter === "all" && "on")}
            >
              All branches
            </button>
            <button
              type="button"
              onClick={() => setBranchFilter("Osu Main")}
              className={cn(branchFilter === "Osu Main" && "on")}
            >
              Osu Main
            </button>
            <button
              type="button"
              onClick={() => setBranchFilter("Spintex Branch")}
              className={cn(branchFilter === "Spintex Branch" && "on")}
            >
              Spintex
            </button>
          </div>

          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
          >
            <UserPlus className="size-3.5" aria-hidden="true" />
            <span>Invite staff</span>
          </button>

          <Link
            href={ROUTES.ROLES}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <Shield className="size-3.5 text-green" aria-hidden="true" />
            <span>Roles</span>
          </Link>

          <Link
            href={ROUTES.PERMISSIONS}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <ShieldCheck className="size-3.5 text-green" aria-hidden="true" />
            <span>Permissions</span>
          </Link>

          <Link
            href={ROUTES.SHIFTS}
            className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
          >
            <Calendar className="size-3.5 text-green" aria-hidden="true" />
            <span>Shifts</span>
          </Link>
        </div>
      </div>

      {/* The only thing in a card is the table */}
      <section className="card overflow-x-auto" id="staff-roster">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Staff Member</th>
              <th scope="col">Role</th>
              <th scope="col">Branch</th>
                <th scope="col" className="text-center">Kiosk PIN</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center">
                    <div className="empty border-0 p-0">
                      <div className="tile-dark mb-3">
                        <Users className="size-7" />
                      </div>
                      <h3 className="font-heading text-xl font-bold text-ink">No staff members found</h3>
                      <p className="text-sm text-muted mt-1">
                        No personnel matching &ldquo;{searchQuery}&rdquo;. Try another name or branch filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="font-medium text-ink">{member.name}</div>
                      <div className="mono text-xs text-muted flex items-center gap-1 mt-0.5">
                        <Phone className="size-3" />
                        <span>{member.phone}</span>
                      </div>
                    </td>
                    <td>
                      <span className="chip chip-neutral font-semibold">
                        {member.role}
                      </span>
                    </td>
                    <td className="text-ink font-medium">{member.branch}</td>
                    <td className="text-center">
                      {member.pinSet ? (
                        <span className="chip chip-ok">
                          <CheckCircle2 className="size-3" />
                          <span>Configured</span>
                        </span>
                      ) : (
                        <span className="chip chip-warn">Not set</span>
                      )}
                    </td>
                    <td>
                      {member.status === "active" ? (
                        <span className="chip chip-ok">Active</span>
                      ) : (
                        <span className="chip chip-neutral">Invited</span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setMembers((prev) =>
                            prev.map((m) =>
                              m.id === member.id ? { ...m, pinSet: !m.pinSet } : m
                            )
                          );
                          showToast(`PIN reset triggered for ${member.name}`);
                        }}
                        className="btn btn-sm btn-ghost text-xs font-bold"
                      >
                        {member.pinSet ? "Reset PIN" : "Setup PIN"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
      </section>

      {/* Invite Staff Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-card border border-stone/20 dark:border-border p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-stone/15 dark:border-border">
              <div>
                <h3 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                  Invite Staff Member
                </h3>
                <p className="text-xs text-stone dark:text-muted-foreground mt-0.5">
                  Sends an instant invitation with cashier till access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="size-8 rounded-lg grid place-items-center text-stone hover:bg-stone/10 dark:hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="mt-4 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="e.g. Ama Darko"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                  Phone Number (Ghana Mobile)
                </label>
                <input
                  type="text"
                  required
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  placeholder="+233 24 000 0000"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none focus:border-accent font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                    Store Role
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none cursor-pointer"
                  >
                    <option value="Cashier">Cashier</option>
                    <option value="Manager">Manager</option>
                    <option value="Stock Clerk">Stock Clerk</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal dark:text-foreground mb-1">
                    Assigned Branch
                  </label>
                  <select
                    value={inviteBranch}
                    onChange={(e) => setInviteBranch(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone/25 dark:border-border bg-white dark:bg-card text-charcoal dark:text-foreground outline-none cursor-pointer"
                  >
                    <option value="Osu Main">Osu Main</option>
                    <option value="Spintex Branch">Spintex Branch</option>
                  </select>
                </div>
              </div>

              <div className="mt-2 pt-4 border-t border-stone/15 dark:border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="btn btn-sm btn-ghost text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-sm btn-primary text-xs"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
