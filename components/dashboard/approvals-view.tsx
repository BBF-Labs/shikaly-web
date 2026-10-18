"use client";

import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Clock,
  Filter,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  IApprovalPolicy,
  IApprovalRequest,
  IConfigurePolicyRequest,
  ISubmitApprovalRequest,
  TApprovalStatus,
  TMembershipRole,
} from "@/interface";
import { formatMinorCurrency } from "@/lib/utils";

export interface ApprovalsViewProps {
  role?: TMembershipRole;
  currentUserId?: string;
  requests?: IApprovalRequest[];
  policies?: IApprovalPolicy[];
  isLoading?: boolean;
  onDecide?: (id: string, decision: "granted" | "rejected", reason?: string) => Promise<unknown>;
  onConfigurePolicy?: (data: IConfigurePolicyRequest) => Promise<unknown>;
  onSubmitRequest?: (data: ISubmitApprovalRequest) => Promise<unknown>;
}

type TApprovalsTab = "pending" | "history" | "policies";

function formatActionType(actionType: string): string {
  switch (actionType) {
    case "order_refund":
      return "Order Refund";
    case "price_override":
      return "Price Override";
    case "discount_exceeded":
      return "Excess Discount";
    case "stock_write_off":
      return "Stock Write-Off";
    case "drawer_reconciliation":
      return "Cash Drawer Float Override";
    case "staff_pin_reset":
      return "Staff PIN Reset";
    default:
      return actionType
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
  }
}

export function ApprovalsView({
  role = "owner",
  currentUserId = "",
  requests = [],
  policies = [],
  isLoading = false,
  onDecide,
  onConfigurePolicy,
  onSubmitRequest,
}: ApprovalsViewProps) {
  const isManagerLike = role === "owner" || role === "business_administrator" || role === "manager";

  const [activeTab, setActiveTab] = useState<TApprovalsTab>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  // Decision Modal State
  const [decidingRequest, setDecidingRequest] = useState<IApprovalRequest | null>(null);
  const [decisionType, setDecisionType] = useState<"granted" | "rejected">("granted");
  const [decisionReason, setDecisionReason] = useState("");
  const [isDeciding, setIsDeciding] = useState(false);

  // Policy Edit Modal State
  const [editingPolicy, setEditingPolicy] = useState<IApprovalPolicy | null>(null);
  const [policyThresholdMajor, setPolicyThresholdMajor] = useState("");
  const [policyEnabled, setPolicyEnabled] = useState(true);
  const [isSavingPolicy, setIsSavingPolicy] = useState(false);

  // New Request Modal State
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [newActionType, setNewActionType] = useState("price_override");
  const [newReason, setNewReason] = useState("");
  const [newExpiresMinutes, setNewExpiresMinutes] = useState("60");
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);

  const searchInputId = useId();
  const decisionReasonId = useId();
  const policyThresholdId = useId();
  const newReasonId = useId();
  const newExpiresId = useId();

  const pendingRequests = useMemo(() => {
    return requests.filter((r) => r.status === "pending" && !r.is_expired);
  }, [requests]);

  const historyRequests = useMemo(() => {
    return requests.filter((r) => r.status !== "pending" || r.is_expired);
  }, [requests]);

  const enabledPoliciesCount = useMemo(() => {
    return policies.filter((p) => p.enabled).length;
  }, [policies]);

  const displayedRequests = useMemo(() => {
    const list = activeTab === "pending" ? pendingRequests : historyRequests;
    return list.filter((r) => {
      if (actionFilter !== "all" && r.action_type !== actionFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesReason = r.reason?.toLowerCase().includes(q);
        const matchesAction = r.action_type.toLowerCase().includes(q);
        const matchesId = r.id.toLowerCase().includes(q);
        return Boolean(matchesReason || matchesAction || matchesId);
      }
      return true;
    });
  }, [activeTab, pendingRequests, historyRequests, actionFilter, searchQuery]);

  const handleOpenDecision = (req: IApprovalRequest, type: "granted" | "rejected") => {
    if (req.maker_user_id === currentUserId) {
      toast.error("Maker-Checker Rule: You cannot decide your own approval request.");
      return;
    }
    setDecidingRequest(req);
    setDecisionType(type);
    setDecisionReason("");
  };

  const handleConfirmDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decidingRequest || !onDecide) return;

    if (decisionType === "rejected" && !decisionReason.trim()) {
      toast.error("Please provide a reason for rejecting this request.");
      return;
    }

    setIsDeciding(true);
    try {
      await onDecide(decidingRequest.id, decisionType, decisionReason.trim() || undefined);
      toast.success(
        decisionType === "granted" ? "Approval request granted successfully." : "Approval request rejected."
      );
      setDecidingRequest(null);
    } catch {
      // Toast handled by error interceptor
    } finally {
      setIsDeciding(false);
    }
  };

  const handleOpenEditPolicy = (policy: IApprovalPolicy) => {
    setEditingPolicy(policy);
    setPolicyThresholdMajor(
      policy.threshold_minor !== null && policy.threshold_minor !== undefined
        ? (policy.threshold_minor / 100).toFixed(2)
        : "0.00"
    );
    setPolicyEnabled(policy.enabled);
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPolicy || !onConfigurePolicy) return;

    const thresholdMinor = Math.round(parseFloat(policyThresholdMajor || "0") * 100);

    setIsSavingPolicy(true);
    try {
      await onConfigurePolicy({
        action_type: editingPolicy.action_type,
        threshold_minor: Number.isNaN(thresholdMinor) ? 0 : thresholdMinor,
        enabled: policyEnabled,
      });
      toast.success(`Policy for ${formatActionType(editingPolicy.action_type)} updated.`);
      setEditingPolicy(null);
    } catch {
      // Toast handled by error interceptor
    } finally {
      setIsSavingPolicy(false);
    }
  };

  const handleSubmitNewRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReason.trim()) {
      toast.error("Please provide a justification for this approval request.");
      return;
    }
    if (!onSubmitRequest) return;

    setIsSubmittingNew(true);
    try {
      await onSubmitRequest({
        action_type: newActionType,
        details: [newReason.trim()],
        reason: newReason.trim(),
        expires_in_minutes: parseInt(newExpiresMinutes, 10) || 60,
      });
      toast.success("Approval request submitted for supervisor review.");
      setIsNewRequestOpen(false);
      setNewReason("");
    } catch {
      // Toast handled by error interceptor
    } finally {
      setIsSubmittingNew(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-forest dark:text-mint">
            Two-Person Governance & Control
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
            Approvals & Maker-Checker
          </h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            Review sensitive manager overrides, refunds, and policy thresholds with strict segregation of duties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="forest"
            size="sm"
            onClick={() => setIsNewRequestOpen(true)}
            className="shadow-[3px_3px_0_var(--ink)] hover:-translate-y-0.5 transition-transform"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Request Approval</span>
          </Button>
        </div>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: Pending Approvals */}
        <div className="rounded-2xl border-[1.5px] border-border bg-paper p-5 shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 dark:bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
              Pending Inbox
            </span>
            <div className="flex items-center gap-1.5 rounded-full bg-amber/15 px-2.5 py-1 text-xs font-extrabold text-amber">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>Awaiting Sign-off</span>
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {pendingRequests.length}
            </span>
            <span className="text-xs text-stone dark:text-muted-foreground">Action items</span>
          </div>
          <p className="mt-2 text-xs text-stone border-t border-border/60 pt-2 dark:text-muted-foreground">
            Transactions requiring supervisor verification before processing.
          </p>
        </div>

        {/* Card 2: Active Threshold Policies */}
        <div className="rounded-2xl border-[1.5px] border-border bg-paper p-5 shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 dark:bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
              Enforced Policies
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-2 py-0.5 text-xs font-bold text-forest dark:bg-mint/10 dark:text-mint">
              <Sliders className="size-3" aria-hidden="true" />
              <span>Configured</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              {enabledPoliciesCount} / {policies.length || 6}
            </span>
            <span className="text-xs text-stone dark:text-muted-foreground">Active rules</span>
          </div>
          <p className="mt-2 text-xs text-stone border-t border-border/60 pt-2 dark:text-muted-foreground">
            Threshold policies automatically intercept operations above financial limits.
          </p>
        </div>

        {/* Card 3: Segregation Invariant */}
        <div className="rounded-2xl border-[1.5px] border-border bg-paper p-5 shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 dark:bg-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
              Duty Segregation
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-2 py-0.5 text-xs font-bold text-forest dark:bg-mint/10 dark:text-mint">
              <ShieldCheck className="size-3" aria-hidden="true" />
              <span>Strict Rule</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
              Two-Person
            </span>
          </div>
          <p className="mt-2 text-xs text-stone border-t border-border/60 pt-2 dark:text-muted-foreground">
            The maker who submits a request is barred by database trigger from acting as the checker.
          </p>
        </div>
      </div>

      {/* 3. Segmented Navigation Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
        <div className="seg">
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={activeTab === "pending" ? "on" : ""}
          >
            <Clock className="inline-block size-3.5 mr-1.5" aria-hidden="true" />
            <span>Pending Approvals ({pendingRequests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={activeTab === "history" ? "on" : ""}
          >
            <CheckSquare className="inline-block size-3.5 mr-1.5" aria-hidden="true" />
            <span>Decision Audit History ({historyRequests.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("policies")}
            className={activeTab === "policies" ? "on" : ""}
          >
            <Settings2 className="inline-block size-3.5 mr-1.5" aria-hidden="true" />
            <span>Threshold Policies ({policies.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1 & 2: REQUEST LISTINGS */}
      {(activeTab === "pending" || activeTab === "history") && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-60 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone dark:text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id={searchInputId}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search requests by reason, operation, or reference..."
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <Select value={actionFilter} onValueChange={(val) => setActionFilter(val ?? "all")}>
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="All Operations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Operations</SelectItem>
                  <SelectItem value="order_refund">Order Refund</SelectItem>
                  <SelectItem value="price_override">Price Override</SelectItem>
                  <SelectItem value="discount_exceeded">Excess Discount</SelectItem>
                  <SelectItem value="stock_write_off">Stock Write-Off</SelectItem>
                  <SelectItem value="drawer_reconciliation">Cash Drawer Float</SelectItem>
                  <SelectItem value="staff_pin_reset">Staff PIN Reset</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Requests Content */}
          {isLoading ? (
            <div className="rounded-2xl border-[1.5px] border-border bg-paper p-12 text-center text-stone dark:bg-card dark:text-muted-foreground">
              <RefreshCw className="size-6 animate-spin mx-auto mb-2 text-forest" />
              <span>Loading approval requests...</span>
            </div>
          ) : displayedRequests.length === 0 ? (
            <div className="rounded-2xl border-[1.5px] border-border bg-paper p-12 text-center text-stone shadow-[3px_3px_0_var(--ink)] dark:bg-card dark:text-muted-foreground">
              <CheckSquare className="size-8 mx-auto mb-2 text-stone/50" />
              <p className="font-semibold text-charcoal dark:text-foreground">
                {activeTab === "pending" ? "No pending approvals" : "No decision history found"}
              </p>
              <p className="text-xs mt-1">
                {activeTab === "pending"
                  ? "All supervisor approval requests have been resolved."
                  : "Resolved and expired requests will appear here."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedRequests.map((req) => {
                const isMaker = req.maker_user_id === currentUserId;
                const requestedTime = req.requested_at
                  ? new Date(req.requested_at).toLocaleString()
                  : "Recently";
                const isExpired = req.is_expired;

                return (
                  <div
                    key={req.id}
                    className="rounded-2xl border-[1.5px] border-border bg-paper p-5 shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5 dark:bg-card"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold bg-stone/10 px-2 py-0.5 rounded text-charcoal dark:bg-muted dark:text-foreground">
                          #{req.id.slice(0, 8).toUpperCase()}
                        </span>
                        <Badge variant="outline" className="text-xs font-bold">
                          {formatActionType(req.action_type)}
                        </Badge>
                        {req.status === "pending" && !isExpired && (
                          <Badge variant="warning" className="text-xs font-bold">
                            Pending Review
                          </Badge>
                        )}
                        {req.status === "granted" && (
                          <Badge variant="forest" className="text-xs font-bold">
                            Granted
                          </Badge>
                        )}
                        {req.status === "rejected" && (
                          <Badge variant="destructive" className="text-xs font-bold">
                            Rejected
                          </Badge>
                        )}
                        {isExpired && (
                          <Badge variant="muted" className="text-xs font-bold">
                            Expired
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-stone dark:text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden="true" />
                        <span>Requested {requestedTime}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-charcoal dark:text-foreground">
                          {req.reason || "No explicit explanation provided."}
                        </p>
                        {req.details && Object.keys(req.details).length > 0 && (
                          <div className="flex flex-wrap gap-2 text-xs text-stone dark:text-muted-foreground">
                            {Object.entries(req.details).map(([k, v]) => (
                              <span key={k} className="rounded bg-stone/5 px-2 py-0.5 font-mono dark:bg-muted/30">
                                {k}: {String(v)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action buttons for pending requests */}
                      {req.status === "pending" && !isExpired && (
                        <div className="flex items-center gap-2 shrink-0">
                          {isMaker ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-stone/10 px-2.5 py-1 text-xs font-bold text-stone dark:bg-muted dark:text-muted-foreground">
                              <Lock className="size-3" aria-hidden="true" />
                              <span>Self-Approval Blocked</span>
                            </span>
                          ) : isManagerLike ? (
                            <>
                              <Button
                                variant="forest"
                                size="sm"
                                onClick={() => handleOpenDecision(req, "granted")}
                                className="h-8 text-xs font-bold"
                              >
                                <CheckCircle2 className="size-3.5 mr-1" aria-hidden="true" />
                                <span>Approve</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenDecision(req, "rejected")}
                                className="h-8 text-xs font-bold text-destructive hover:bg-destructive/10"
                              >
                                <XCircle className="size-3.5 mr-1" aria-hidden="true" />
                                <span>Reject</span>
                              </Button>
                            </>
                          ) : (
                            <span className="text-xs text-stone dark:text-muted-foreground">
                              Awaiting Manager Sign-off
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Decision note if resolved */}
                    {req.decisions && req.decisions.length > 0 && (
                      <div className="mt-3 rounded-xl border border-border bg-stone/5 p-3 text-xs dark:bg-muted/20">
                        <div className="flex items-center justify-between font-bold text-charcoal dark:text-foreground">
                          <span>
                            {req.decisions[0].decision === "granted" ? "✓ Granted by Checker" : "✕ Rejected by Checker"}
                          </span>
                          <span className="text-stone font-normal dark:text-muted-foreground">
                            {req.decisions[0].decided_at
                              ? new Date(req.decisions[0].decided_at).toLocaleString()
                              : ""}
                          </span>
                        </div>
                        {req.decisions[0].reason && (
                          <p className="mt-1 text-stone dark:text-muted-foreground">
                            Note: {req.decisions[0].reason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: THRESHOLD POLICIES */}
      {activeTab === "policies" && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border-[1.5px] border-border bg-paper shadow-[3px_3px_0_var(--ink)] dark:bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-stone/5 text-xs font-bold uppercase tracking-wider text-stone dark:bg-muted/30 dark:text-muted-foreground">
                    <th className="py-3 px-4">Operation</th>
                    <th className="py-3 px-4">Threshold Amount</th>
                    <th className="py-3 px-4">Enforcement Status</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {policies.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-stone dark:text-muted-foreground">
                        <p className="font-semibold">Default policies active</p>
                        <p className="text-xs mt-1">Configure custom thresholds for manager approval intercepts.</p>
                      </td>
                    </tr>
                  ) : (
                    policies.map((policy) => (
                      <tr key={policy.action_type} className="hover:bg-stone/5 dark:hover:bg-muted/20">
                        <td className="py-3.5 px-4 font-semibold text-charcoal dark:text-foreground">
                          {formatActionType(policy.action_type)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-charcoal dark:text-foreground">
                          {policy.threshold_minor !== null && policy.threshold_minor !== undefined && policy.threshold_minor > 0
                            ? formatMinorCurrency(policy.threshold_minor, "GHS")
                            : "Always Required (₵0.00)"}
                        </td>
                        <td className="py-3.5 px-4">
                          {policy.enabled ? (
                            <Badge variant="forest" className="text-xs font-bold">
                              Enforced
                            </Badge>
                          ) : (
                            <Badge variant="muted" className="text-xs font-bold">
                              Disabled
                            </Badge>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isManagerLike && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenEditPolicy(policy)}
                              className="h-7 text-xs font-bold hover:text-forest"
                            >
                              <span>Edit Rule</span>
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG 1: DECIDE APPROVAL REQUEST */}
      <Dialog open={!!decidingRequest} onOpenChange={(open) => !open && setDecidingRequest(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              {decisionType === "granted" ? "Approve Operation" : "Reject Operation"}
            </DialogTitle>
            <DialogDescription>
              {decisionType === "granted"
                ? "Confirm that you have inspected and authorized this transaction as supervisor."
                : "Specify the reason this request is being rejected."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmDecision} className="space-y-4">
            <div className="rounded-xl border border-border bg-stone/5 p-3 text-xs dark:bg-muted/20 space-y-1">
              <span className="font-bold text-charcoal dark:text-foreground">
                {decidingRequest && formatActionType(decidingRequest.action_type)}
              </span>
              <p className="text-stone dark:text-muted-foreground">
                Maker Justification: {decidingRequest?.reason || "—"}
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={decisionReasonId} className="text-xs font-bold text-charcoal dark:text-foreground">
                Checker Reason {decisionType === "rejected" ? "*" : "(Optional)"}
              </label>
              <Input
                id={decisionReasonId}
                required={decisionType === "rejected"}
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                placeholder={
                  decisionType === "granted"
                    ? "e.g. Verified customer receipt and approved refund"
                    : "e.g. Discount exceeds allowed margin"
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDecidingRequest(null)}
                disabled={isDeciding}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={decisionType === "granted" ? "forest" : "destructive"}
                disabled={isDeciding}
                className="shadow-[3px_3px_0_var(--ink)]"
              >
                {isDeciding ? "Resolving..." : decisionType === "granted" ? "Confirm Approval" : "Confirm Rejection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 2: EDIT THRESHOLD POLICY */}
      <Dialog open={!!editingPolicy} onOpenChange={(open) => !open && setEditingPolicy(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              Configure Approval Policy
            </DialogTitle>
            <DialogDescription>
              Adjust the threshold amount above which manager approval is triggered.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSavePolicy} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal dark:text-foreground">
                Operation Type
              </label>
              <Input
                disabled
                value={editingPolicy ? formatActionType(editingPolicy.action_type) : ""}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={policyThresholdId} className="text-xs font-bold text-charcoal dark:text-foreground">
                Threshold Amount (₵) *
              </label>
              <Input
                id={policyThresholdId}
                type="number"
                step="0.01"
                min="0"
                required
                value={policyThresholdMajor}
                onChange={(e) => setPolicyThresholdMajor(e.target.value)}
                placeholder="500.00"
              />
              <p className="text-[11px] text-stone dark:text-muted-foreground">
                Operations exceeding this amount will automatically require supervisor sign-off. Set to 0 to require approval on every instance.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                id="policy-enabled-toggle"
                type="checkbox"
                checked={policyEnabled}
                onChange={(e) => setPolicyEnabled(e.target.checked)}
                className="size-4 rounded border-border"
              />
              <label htmlFor="policy-enabled-toggle" className="text-sm font-semibold text-charcoal dark:text-foreground">
                Enforce this policy rule
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingPolicy(null)}
                disabled={isSavingPolicy}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                disabled={isSavingPolicy}
                className="shadow-[3px_3px_0_var(--ink)]"
              >
                {isSavingPolicy ? "Saving..." : "Save Policy"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 3: SUBMIT NEW APPROVAL REQUEST */}
      <Dialog open={isNewRequestOpen} onOpenChange={setIsNewRequestOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              Submit Approval Request
            </DialogTitle>
            <DialogDescription>
              Request supervisor authorization for a protected action or threshold override.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitNewRequest} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal dark:text-foreground">
                Operation Type *
              </label>
              <Select value={newActionType} onValueChange={(val) => setNewActionType(val ?? "price_override")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price_override">Price Override</SelectItem>
                  <SelectItem value="order_refund">Order Refund</SelectItem>
                  <SelectItem value="discount_exceeded">Excess Discount</SelectItem>
                  <SelectItem value="stock_write_off">Stock Write-Off</SelectItem>
                  <SelectItem value="drawer_reconciliation">Cash Drawer Float Override</SelectItem>
                  <SelectItem value="staff_pin_reset">Staff PIN Reset</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={newReasonId} className="text-xs font-bold text-charcoal dark:text-foreground">
                Reason & Justification *
              </label>
              <Input
                id={newReasonId}
                required
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="e.g. Customer return with damaged packaging"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={newExpiresId} className="text-xs font-bold text-charcoal dark:text-foreground">
                Valid For (Minutes)
              </label>
              <Input
                id={newExpiresId}
                type="number"
                min="5"
                max="1440"
                value={newExpiresMinutes}
                onChange={(e) => setNewExpiresMinutes(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsNewRequestOpen(false)}
                disabled={isSubmittingNew}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                disabled={isSubmittingNew}
                className="shadow-[3px_3px_0_var(--ink)]"
              >
                {isSubmittingNew ? "Submitting..." : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
