"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  History,
  KeyRound,
  Pencil,
  Shield,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

import type {
  IStaffActivityItem,
  IStaffActivitySummary,
  TStaffActivityData,
  IStaffInvitation,
  IStaffMember,
  IUpdateStaffRequest,
  TMembershipRole,
} from "@/interface";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { formatMoney, type IPlanLimitGuard } from "@/lib";
import { cn } from "@/lib/utils";

import { PlanLimitNote } from "./plan-limit-note";

export type TStaffTab = "staff" | "shifts";

export interface StaffShiftsViewProps {
  role?: TMembershipRole;
  initialTab?: TStaffTab;
  staff?: IStaffMember[];
  invitations?: IStaffInvitation[];
  branches?: Array<{ id: string; name: string }>;
  isLoading?: boolean;
  planLimit?: IPlanLimitGuard | null;
  onPlanLimitReached?: () => void;
  onInviteStaff?: (data: { name: string; role: string; phone: string; email?: string; branch_id?: string }) => Promise<unknown> | void;
  onUpdateStaff?: (staffId: string, data: IUpdateStaffRequest) => Promise<unknown> | void;
  onSetPin?: (staffId: string, pin: string) => Promise<unknown> | void;
  activityList?: TStaffActivityData | null;
  isActivityLoading?: boolean;
  activeActivityStaffId?: string | null;
  onSelectActivityStaff?: (member: IStaffMember | null) => void;
}

export function StaffShiftsView({
  initialTab = "staff",
  staff: staffProp,
  invitations: invitationsProp,
  branches = [],
  planLimit,
  onPlanLimitReached,
  onInviteStaff,
  onUpdateStaff,
  onSetPin,
  activityList,
  isActivityLoading,
  activeActivityStaffId,
  onSelectActivityStaff,
}: StaffShiftsViewProps) {
  const [activeTab, setActiveTab] = useState<TStaffTab>(initialTab);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleOpenInvite = () => {
    if (planLimit?.reached && onPlanLimitReached) {
      onPlanLimitReached();
      return;
    }
    setInviteModalOpen(true);
  };

  const staffList = staffProp ?? [];
  const pendingInvitesCount = invitationsProp?.length ?? 0;

  // Invite modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviteRole, setInviteRole] = useState("cashier");
  const [inviteBranch, setInviteBranch] = useState("Osu Main");

  // Edit modal
  const [editMember, setEditMember] = useState<IStaffMember | null>(null);
  const [editRole, setEditRole] = useState("cashier");
  const [editBranchId, setEditBranchId] = useState("");
  const [editTitle, setEditTitle] = useState("");

  // PIN modal
  const [pinMember, setPinMember] = useState<IStaffMember | null>(null);
  const [newPin, setNewPin] = useState("");

  const activityMember = activeActivityStaffId
    ? (staffList.find((s) => s.user_id === activeActivityStaffId) ?? null)
    : null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitePhone.trim()) return;
    setInviteModalOpen(false);
    onInviteStaff?.({
      name: inviteName.trim() || "Staff Member",
      phone: invitePhone.trim(),
      role: inviteRole,
    });
    showToast(`Invitation sent to ${invitePhone}`);
    setInviteName("");
    setInvitePhone("");
  };

  const handleOpenEdit = (member: IStaffMember) => {
    setEditMember(member);
    setEditRole(member.role || "cashier");
    setEditBranchId(member.branch_id || (branches[0]?.id ?? ""));
    setEditTitle(member.title || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMember) return;
    try {
      await onUpdateStaff?.(editMember.user_id, {
        role: editRole,
        branch_id: editBranchId || null,
        title: editTitle.trim() || null,
        display_name: editMember.display_name,
      });
      showToast(`Updated ${editMember.display_name}`);
      setEditMember(null);
    } catch {
      showToast("Failed to update staff member");
    }
  };

  const handleOpenPin = (member: IStaffMember) => {
    setPinMember(member);
    setNewPin("");
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinMember || !newPin.trim()) return;
    try {
      await onSetPin?.(pinMember.user_id, newPin.trim());
      showToast(`PIN updated for ${pinMember.display_name}`);
      setPinMember(null);
      setNewPin("");
    } catch {
      showToast("Failed to set cashier PIN");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">Staff &amp; Shifts</h1>
          <p className="page-sub">
            Manage your store roster, branch roles, cashier PINs, and shift reviews.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PlanLimitNote guard={planLimit} />
          <Button
            type="button"
            variant="forest"
            size="sm"
            onClick={handleOpenInvite}
          >
            <UserPlus className="size-3.5" aria-hidden="true" />
            <span>Invite staff</span>
          </Button>
        </div>
      </div>

      {/* Sub-nav Pill Tabs (.ptabs reference UI) */}
      <div className="ptabs w-fit max-w-full self-start overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("staff")}
          className={cn(activeTab === "staff" && "on")}
        >
          <Users className={cn("size-3.5", activeTab === "staff" ? "text-accent" : "text-muted")} />
          <span>Staff members</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("shifts")}
          className={cn(activeTab === "shifts" && "on")}
        >
          <Calendar className={cn("size-3.5", activeTab === "shifts" ? "text-accent" : "text-muted")} />
          <span>Shifts &amp; Rotation</span>
        </button>
      </div>

      {/* TAB 1: STAFF MEMBERS */}
      {activeTab === "staff" && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
              <Users className="size-4 text-forest" />
              <span>Team members</span>
              {pendingInvitesCount > 0 && (
                <span className="chip chip-warn text-[10px] font-bold">
                  {pendingInvitesCount} pending
                </span>
              )}
            </h2>
            <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">
              Roles control access permissions. Cashiers and stock clerks log in to the POS with a 4–6 digit PIN.
            </p>
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={handleOpenInvite}
              className="mt-4"
            >
              <UserPlus className="size-3.5" aria-hidden="true" />
              <span>Invite new member</span>
            </Button>
          </div>

          <div className="overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
            <div className="overflow-x-auto">
              <table className="tbl w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Branch</th>
                    <th className="px-5 py-4 text-center">PIN Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/5">
                  {staffList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-sm text-charcoal-muted">
                        No team members found. Invite staff members to build your store roster.
                      </td>
                    </tr>
                  ) : (
                    staffList.map((member) => {
                      const branchName =
                        branches.find((b) => b.id === member.branch_id)?.name ??
                        (member.branch_id ? "Assigned Branch" : "All branches");
                      const hasPin =
                        member.has_pin === true ||
                        member.has_pin === "true" ||
                        member.has_pin === "1";

                      return (
                        <tr key={member.user_id} className="hover:bg-sand/20">
                          <td className="px-5 py-4">
                            <div className="font-semibold text-charcoal">{member.display_name}</div>
                            {member.title && (
                              <div className="text-xs text-charcoal-muted">{member.title}</div>
                            )}
                          </td>
                          <td className="px-5 py-4 text-charcoal-muted capitalize">{member.role}</td>
                          <td className="px-5 py-4 font-medium text-charcoal">{branchName}</td>
                          <td className="px-5 py-4 text-center">
                            <span
                              className={cn(
                                "chip font-bold",
                                hasPin ? "chip-ok" : "chip-warn",
                              )}
                            >
                              {hasPin ? "Set" : "Pending"}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                onClick={() => onSelectActivityStaff?.(member)}
                                title="View recent staff activity"
                              >
                                <History className="size-3 mr-1" aria-hidden="true" />
                                Activity
                              </Button>
                              <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                onClick={() => handleOpenPin(member)}
                                title="Set or reset quick-switch PIN"
                              >
                                <KeyRound className="size-3 mr-1" aria-hidden="true" />
                                PIN
                              </Button>
                              <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                onClick={() => handleOpenEdit(member)}
                                title="Edit role & branch assignment"
                              >
                                <Pencil className="size-3 mr-1" aria-hidden="true" />
                                Edit
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: SHIFTS & ROTATION */}
      {activeTab === "shifts" && (
        <div className="flex flex-col gap-8">
          {/* Shift Rotation */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Calendar className="size-4 text-forest" />
                <span>Weekly rotation</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">
                Active roster across operating branches for this current week.
              </p>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white p-5 shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-charcoal/10 bg-sand/30 text-xs font-semibold text-charcoal-muted uppercase">
                    <tr>
                      <th className="px-4 py-3">Cashier</th>
                      <th className="px-4 py-3">Mon</th>
                      <th className="px-4 py-3">Tue</th>
                      <th className="px-4 py-3">Wed</th>
                      <th className="px-4 py-3">Thu</th>
                      <th className="px-4 py-3">Fri</th>
                      <th className="px-4 py-3">Sat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal/5 font-semibold text-xs">
                    {staffList.filter((m) => m.role?.toLowerCase().includes("cashier")).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-xs text-charcoal-muted">
                          No cashiers on roster for weekly rotation. Invite a cashier to assign shifts.
                        </td>
                      </tr>
                    ) : (
                      staffList
                        .filter((m) => m.role?.toLowerCase().includes("cashier"))
                        .map((member) => (
                          <tr key={member.user_id}>
                            <td className="px-4 py-3 font-bold text-charcoal">{member.display_name}</td>
                            <td className="px-4 py-3 text-charcoal-muted">—</td>
                            <td className="px-4 py-3 text-charcoal-muted">—</td>
                            <td className="px-4 py-3 text-charcoal-muted">—</td>
                            <td className="px-4 py-3 text-charcoal-muted">—</td>
                            <td className="px-4 py-3 text-charcoal-muted">—</td>
                            <td className="px-4 py-3 text-charcoal-muted">—</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Shifts to review */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Clock className="size-4 text-forest" />
                <span>Shifts to review</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">
                Blind cash-ups closed with a counted cash variance requiring manager confirmation.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-charcoal/10 bg-white p-5 shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
              <div className="py-4 text-center text-xs text-charcoal-muted">
                All cashier till drawers are reconciled. No open cash variances requiring manager review.
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Invite Staff Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs">
          <div className="card w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-bg-3">
              <h3 className="font-heading text-lg font-bold text-ink">Invite team member</h3>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="text-muted hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="mt-4 flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-ink uppercase tracking-wide">
                  Phone number or email
                </label>
                <Input
                  type="text"
                  size="sm"
                  placeholder="+233 24 123 4567 or email"
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  className="mt-1.5"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-ink uppercase tracking-wide">
                  Role
                </label>
                <div className="mt-1.5">
                  <Select
                    value={inviteRole}
                    onValueChange={(val) => val && setInviteRole(val)}
                  >
                    <SelectTrigger size="sm">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cashier">Cashier (Till sales, personal PIN)</SelectItem>
                      <SelectItem value="stock_clerk">Stock Clerk (Receive stock, count batches)</SelectItem>
                      <SelectItem value="manager">Manager (Discounts, shift approvals, void sales)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-ink uppercase tracking-wide">
                  Assigned Branch
                </label>
                <div className="mt-1.5">
                  <Select
                    value={inviteBranch}
                    onValueChange={(val) => val && setInviteBranch(val)}
                  >
                    <SelectTrigger size="sm">
                      <SelectValue placeholder="Branch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Osu Main">Osu Main</SelectItem>
                      <SelectItem value="East Legon">East Legon</SelectItem>
                      <SelectItem value="Kumasi Adum">Kumasi Adum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setInviteModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="forest"
                >
                  Send invitation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[1.75rem] border-[1.5px] border-border bg-white p-6 shadow-2xl dark:bg-card dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-foreground">
                  Edit Staff Profile
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Update role and branch assignment for {editMember.display_name}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditMember(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                  Position / Title
                </label>
                <Input
                  type="text"
                  size="sm"
                  placeholder="e.g. Senior Cashier"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 border-[1.5px] border-border"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                  Assigned Role
                </label>
                <div className="mt-1.5">
                  <Select
                    value={editRole}
                    onValueChange={(val) => val && setEditRole(val)}
                  >
                    <SelectTrigger size="sm" className="border-[1.5px] border-border">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cashier">Cashier (POS till checkout & floats)</SelectItem>
                      <SelectItem value="stock_clerk">Stock Clerk (Deliveries & inventory)</SelectItem>
                      <SelectItem value="manager">Manager (Shift audits & discounts)</SelectItem>
                      <SelectItem value="business_administrator">Business Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                  Assigned Branch
                </label>
                <div className="mt-1.5">
                  <Select
                    value={editBranchId || "all"}
                    onValueChange={(val) => setEditBranchId(val === "all" ? "" : (val ?? ""))}
                  >
                    <SelectTrigger size="sm" className="border-[1.5px] border-border">
                      <SelectValue placeholder="Branch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Branches (Roaming)</SelectItem>
                      {branches.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditMember(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="forest"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cashier PIN Modal */}
      {pinMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-[1.75rem] border-[1.5px] border-border bg-white p-6 shadow-2xl dark:bg-card dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-forest/10 text-forest border border-forest/20">
                  <KeyRound className="size-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-foreground">
                    Cashier Quick PIN
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    For {pinMember.display_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPinMember(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Enter a 4 to 6-digit numeric PIN for quick cashier login and shift switching at the POS till.
            </p>

            <form onSubmit={handleSavePin} className="mt-4 flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-foreground uppercase tracking-wide">
                  New Cashier PIN (4–6 Digits)
                </label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="••••"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/[^0-9]/g, ""))}
                  className="mt-1.5 font-mono text-center text-lg tracking-widest border-[1.5px] border-border"
                  autoFocus
                  required
                />
              </div>

              <div className="mt-4 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPinMember(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="forest"
                  disabled={newPin.length < 4}
                >
                  Update PIN
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Activity Log Modal */}
      {activityMember && (
        <StaffActivityModal
          member={activityMember}
          activities={activityList}
          isLoading={isActivityLoading}
          onClose={() => onSelectActivityStaff?.(null)}
          branches={branches}
        />
      )}
    </div>
  );
}

function StaffActivityModal({
  member,
  activities,
  isLoading,
  onClose,
  branches,
}: {
  member: IStaffMember;
  activities?: TStaffActivityData | null;
  isLoading?: boolean;
  onClose: () => void;
  branches: Array<{ id: string; name: string }>;
}) {
  const { format: formatPrice } = useBusinessCurrency();
  const branchName = branches.find((b) => b.id === member.branch_id)?.name ?? "All branches";

  const isSummary = activities && !Array.isArray(activities) && "sales_count" in activities;
  const summary: IStaffActivitySummary | null = isSummary ? (activities as IStaffActivitySummary) : null;

  const activityItems: IStaffActivityItem[] = Array.isArray(activities)
    ? activities
    : summary?.recent_orders?.map((ord) => ({
        id: ord.id,
        staff_id: member.user_id,
        action: `Order ${ord.status}`,
        details: `Amount: ${formatMoney(ord.total_minor, ord.currency)}`,
        occurred_at: ord.created_at,
      })) ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl border-[1.5px] border-border bg-card p-6 text-card-foreground shadow-2xl dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between border-b border-border/50 pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-foreground">
              {member.display_name} — Activity Log
            </h3>
            <p className="text-xs text-muted-foreground capitalize">
              {member.role} • {branchName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        {summary && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-xl border-[1.5px] border-border/80 bg-background/50 p-2.5 text-center shadow-[2px_2px_0_var(--ink)]">
              <div className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Sales</div>
              <div className="text-sm font-bold text-foreground mt-0.5">
                {formatPrice(summary.sales_total_minor)}
              </div>
              <div className="text-[10px] text-muted-foreground">{summary.sales_count} orders</div>
            </div>
            <div className="rounded-xl border-[1.5px] border-border/80 bg-background/50 p-2.5 text-center shadow-[2px_2px_0_var(--ink)]">
              <div className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Shifts</div>
              <div className="text-sm font-bold text-foreground mt-0.5">{summary.shifts_count}</div>
              <div className="text-[10px] text-muted-foreground">Completed</div>
            </div>
            <div className="rounded-xl border-[1.5px] border-border/80 bg-background/50 p-2.5 text-center shadow-[2px_2px_0_var(--ink)]">
              <div className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Voids/Refunds</div>
              <div className="text-sm font-bold text-foreground mt-0.5">{summary.voids_count + summary.refunds_count}</div>
              <div className="text-[10px] text-muted-foreground">{summary.voids_count} void / {summary.refunds_count} ref</div>
            </div>
          </div>
        )}

        <div className="mt-4 max-h-80 overflow-y-auto space-y-2.5">
          {isLoading ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Loading recent staff activity...
            </div>
          ) : activityItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No recent activity records found for this team member.
            </div>
          ) : (
            activityItems.map((act) => (
              <div
                key={act.id}
                className="flex items-start justify-between rounded-lg border border-border/60 bg-sand/10 p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-foreground capitalize">
                    {act.action.replace(/_/g, " ")}
                  </div>
                  {act.details && (
                    <div className="mt-0.5 text-muted-foreground">{act.details}</div>
                  )}
                </div>
                <div className="shrink-0 text-[11px] text-muted-foreground">
                  {new Date(act.occurred_at).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
