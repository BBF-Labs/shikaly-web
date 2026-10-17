"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

import type { IStaffInvitation, IStaffMember, TMembershipRole } from "@/interface";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type TStaffTab = "staff" | "shifts";

export interface StaffShiftsViewProps {
  role?: TMembershipRole;
  initialTab?: TStaffTab;
  staff?: IStaffMember[];
  invitations?: IStaffInvitation[];
  isLoading?: boolean;
  onInviteStaff?: (data: { name: string; role: string; phone: string; email?: string; branch_id?: string }) => Promise<unknown> | void;
}

export function StaffShiftsView({
  initialTab = "staff",
  staff: staffProp,
  invitations: invitationsProp,
  onInviteStaff,
}: StaffShiftsViewProps) {
  const [activeTab, setActiveTab] = useState<TStaffTab>(initialTab);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const staffList = staffProp ?? [];
  const pendingInvitesCount = invitationsProp?.length ?? 0;

  // Invite modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviteRole, setInviteRole] = useState("cashier");
  const [inviteBranch, setInviteBranch] = useState("Osu Main");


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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="btn btn-primary btn-sm"
          >
            <UserPlus className="size-3.5" />
            <span>Invite staff</span>
          </button>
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
            <button
              type="button"
              onClick={() => setInviteModalOpen(true)}
              className="pressable mt-4 inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-forest/90"
            >
              <UserPlus className="size-3.5" />
              <span>Invite new member</span>
            </button>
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
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal/5">
                  {staffList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-sm text-charcoal-muted">
                        No team members found. Invite staff members to build your store roster.
                      </td>
                    </tr>
                  ) : (
                    staffList.map((member) => (
                      <tr key={member.user_id} className="hover:bg-sand/20">
                        <td className="px-5 py-4 font-semibold text-charcoal">{member.display_name}</td>
                        <td className="px-5 py-4 text-charcoal-muted capitalize">{member.role}</td>
                        <td className="px-5 py-4">{member.branch_id || "All branches"}</td>
                        <td className="px-5 py-4 text-center">
                          <span
                            className={cn(
                              "chip font-bold",
                              member.has_pin === true || member.has_pin === "true" || member.has_pin === "1"
                                ? "chip-ok"
                                : "chip-warn",
                            )}
                          >
                            {member.has_pin === true || member.has_pin === "true" || member.has_pin === "1"
                              ? "Set"
                              : "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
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
                  variant="accent"
                >
                  Send invitation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
