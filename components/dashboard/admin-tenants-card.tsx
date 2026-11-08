"use client";

import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Filter,
  LifeBuoy,
  Percent,
  PowerOff,
  RotateCcw,
  Search,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import React, { useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { IAdminTenant, ICreateSupportGrantRequest, ITenantPlatformFee } from "@/interface";
import { formatFeePercent, MAX_PLATFORM_FEE_PERCENT, parseFeePercentInput } from "@/lib";
import { cn, formatDate } from "@/lib/utils";

import { chipClass } from "./status-chip";

export interface AdminTenantsCardProps {
  tenants: IAdminTenant[];
  isLoading?: boolean;
  onSuspendTenant: (tenantId: string, reason: string) => Promise<void>;
  onReactivateTenant: (tenantId: string, reason: string) => Promise<void>;
  onCreateSupportGrant: (data: ICreateSupportGrantRequest) => Promise<void>;
  feeTenantId: string | null;
  onFeeTenantChange: (tenantId: string | null) => void;
  platformFee?: ITenantPlatformFee;
  isLoadingPlatformFee?: boolean;
  onSavePlatformFee: (tenantId: string, basisPoints: number | null) => Promise<void>;
}

export function AdminTenantsCard({
  tenants,
  isLoading = false,
  onSuspendTenant,
  onReactivateTenant,
  onCreateSupportGrant,
  feeTenantId,
  onFeeTenantChange,
  platformFee,
  isLoadingPlatformFee = false,
  onSavePlatformFee,
}: AdminTenantsCardProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [activeModal, setActiveModal] = useState<"suspend" | "reactivate" | "grant" | null>(null);
  const [selectedTenant, setSelectedTenant] = useState<IAdminTenant | null>(null);
  const [reason, setReason] = useState("");
  const [grantDuration, setGrantDuration] = useState<string>("60");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [feeText, setFeeText] = useState("");
  const [feeSaving, setFeeSaving] = useState(false);
  const [syncedFee, setSyncedFee] = useState<ITenantPlatformFee | undefined>(undefined);
  if (platformFee !== syncedFee) {
    setSyncedFee(platformFee);
    setFeeText(platformFee?.override_bp != null ? String(platformFee.override_bp / 100) : "");
  }
  const feeTenant = tenants.find((tenant) => tenant.id === feeTenantId) ?? null;
  const parsedFee = parseFeePercentInput(feeText);
  const feeId = useId();

  const handleSaveFee = async () => {
    if (!feeTenantId || !parsedFee.ok) return;
    setFeeSaving(true);
    try {
      await onSavePlatformFee(feeTenantId, parsedFee.basisPoints);
      onFeeTenantChange(null);
    } finally {
      setFeeSaving(false);
    }
  };

  const searchInputId = useId();
  const reasonInputId = useId();

  const filteredTenants = useMemo(() => {
    return tenants.filter((tenant) => {
      const matchesSearch =
        search.trim() === "" ||
        tenant.name.toLowerCase().includes(search.toLowerCase()) ||
        tenant.business_code.toLowerCase().includes(search.toLowerCase()) ||
        tenant.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        tenant.status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [tenants, search, statusFilter]);

  const handleOpenSuspend = (tenant: IAdminTenant) => {
    setSelectedTenant(tenant);
    setReason("");
    setActiveModal("suspend");
  };

  const handleOpenReactivate = (tenant: IAdminTenant) => {
    setSelectedTenant(tenant);
    setReason("");
    setActiveModal("reactivate");
  };

  const handleOpenGrant = (tenant: IAdminTenant) => {
    setSelectedTenant(tenant);
    setReason("");
    setGrantDuration("60");
    setActiveModal("grant");
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setActiveModal(null);
    setSelectedTenant(null);
    setReason("");
  };

  const handleConfirmAction = async () => {
    if (!selectedTenant) return;
    setIsSubmitting(true);
    try {
      if (activeModal === "suspend") {
        await onSuspendTenant(selectedTenant.id, reason.trim() || "Administrative suspension");
      } else if (activeModal === "reactivate") {
        await onReactivateTenant(selectedTenant.id, reason.trim() || "Administrative reactivation");
      } else if (activeModal === "grant") {
        await onCreateSupportGrant({
          business_id: selectedTenant.id,
          reason: reason.trim() || "Platform Operator Support Session",
          duration_minutes: Number.parseInt(grantDuration, 10) || 60,
        });
      }
      handleCloseModal();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Section Header on top */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-tight text-(--lp-ink) sm:text-2xl">
              Businesses
            </h2>
            <p className="mt-1 text-xs text-(--lp-muted)">
              Everyone using Shikaly: their verification, status and support access.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={chipClass("neutral", "text-xs")}>
              {filteredTenants.length} of {tenants.length} businesses
            </span>
          </div>
        </div>

        {/* Filters and Search Bar on top */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-60 flex-1">
            <Label htmlFor={searchInputId} className="sr-only">
              Search businesses
            </Label>
            <Input
              id={searchInputId}
              type="search"
              placeholder="Search name, code, category…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="size-4 text-(--lp-muted)" aria-hidden="true" />}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end">
            <Filter className="size-4 text-(--lp-muted)" aria-hidden="true" />
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val ?? "all")}>
              <SelectTrigger className="w-36 text-xs font-medium">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Standalone Table Container */}
        <div className="overflow-x-auto rounded-[1.25rem] border-0 bg-(--lp-surface)">
          <Table fill={false}>
              <TableHeader className="bg-(--lp-surface)">
                <TableRow>
                  <TableHead className="w-[280px]">Business & Code</TableHead>
                  <TableHead>Category & Currency</TableHead>
                  <TableHead>Devices</TableHead>
                  <TableHead>KYC Status</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <TableRow key={`skeleton-row-${idx}`}>
                      <TableCell>
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </TableCell>
                      <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="ml-auto h-8 w-24" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredTenants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-48 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Building2 className="size-8 text-(--lp-muted)" aria-hidden="true" />
                        <p className="text-sm font-semibold text-(--lp-ink)">No tenant businesses found</p>
                        <p className="text-xs text-(--lp-muted)">
                          {search.trim() ? "Try clearing search or filter query." : "No businesses are registered yet."}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTenants.map((tenant) => {
                    const isSuspended = tenant.status.toLowerCase() === "suspended";
                    const isPending = tenant.status.toLowerCase() === "pending";
                    const isVerified =
                      typeof tenant.verification_status === "string"
                        ? tenant.verification_status.toLowerCase() === "verified"
                        : tenant.verification_status?.status?.toLowerCase() === "verified";

                    return (
                      <TableRow key={tenant.id} className="transition-colors hover:bg-(--lp-surface)">
                        <TableCell className="py-3.5">
                          <div className="flex flex-col">
                            <span className="font-semibold text-(--lp-ink)">{tenant.name}</span>
                            <span className="text-xs text-(--lp-muted)">
                              {[tenant.business_code, tenant.country_code].filter(Boolean).join(" · ")}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="text-xs text-(--lp-ink) capitalize">
                          {tenant.category} · <span className="font-mono">{tenant.base_currency}</span>
                        </TableCell>

                        <TableCell>
                          <div className="inline-flex items-center gap-1.5 text-xs text-(--lp-ink)">
                            <Smartphone className="size-3.5 text-(--lp-muted)" aria-hidden="true" />
                            <span>{tenant.device_count ?? 1}</span>
                          </div>
                        </TableCell>

                        <TableCell>
                          {isVerified ? (
                            <span className={chipClass("ok", "gap-1 text-sm")}>
                              <CheckCircle2 className="size-3" aria-hidden="true" />
                              Verified
                            </span>
                          ) : (
                            <span className={chipClass("warn", "gap-1 text-sm")}>
                              <Clock className="size-3" aria-hidden="true" />
                              Pending KYC
                            </span>
                          )}
                        </TableCell>

                        <TableCell>
                          {isSuspended ? (
                            <span className={chipClass("danger", "gap-1 text-sm")}>
                              <ShieldAlert className="size-3" aria-hidden="true" />
                              Suspended
                            </span>
                          ) : isPending ? (
                            <span className={chipClass("warn", "gap-1 text-sm")}>
                              <Clock className="size-3" aria-hidden="true" />
                              Pending
                            </span>
                          ) : (
                            <span className={chipClass("ok", "gap-1 text-sm")}>
                              <CheckCircle2 className="size-3" aria-hidden="true" />
                              Active
                            </span>
                          )}
                        </TableCell>

                        <TableCell className="text-xs text-(--lp-muted)">
                          {formatDate(tenant.created_at)}
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1 text-xs rounded-full"
                              onClick={() => onFeeTenantChange(tenant.id)}
                            >
                              <Percent className="size-3.5 text-(--lp-ink)" aria-hidden="true" />
                              <span>Fee</span>
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1 text-xs rounded-full"
                              onClick={() => handleOpenGrant(tenant)}
                            >
                              <LifeBuoy className="size-3.5 text-(--lp-ink)" aria-hidden="true" />
                              <span>Support</span>
                            </Button>

                            {isSuspended ? (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1 text-xs text-(--lp-ink) hover:text-(--lp-ink) rounded-full"
                                onClick={() => handleOpenReactivate(tenant)}
                              >
                                <RotateCcw className="size-3.5" aria-hidden="true" />
                                <span>Reactivate</span>
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1 text-xs text-(--lp-ember) hover:bg-(--lp-raise) rounded-full"
                                onClick={() => handleOpenSuspend(tenant)}
                              >
                                <PowerOff className="size-3.5" aria-hidden="true" />
                                <span>Suspend</span>
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

      <Dialog open={feeTenantId !== null} onOpenChange={(open) => !open && !feeSaving && onFeeTenantChange(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Percent className="size-5 text-(--lp-ink)" aria-hidden="true" />
              Platform fee for {feeTenant?.name ?? "this business"}
            </DialogTitle>
            <DialogDescription>
              {platformFee
                ? `Currently ${formatFeePercent(platformFee.platform_fee_bp)}${platformFee.override_bp === null ? " (the default)" : " (a custom rate)"}. The default is ${formatFeePercent(platformFee.default_bp)}.`
                : "Loading the current rate."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor={feeId}>Custom rate (%)</Label>
            <Input
              id={feeId}
              inputMode="decimal"
              placeholder={platformFee ? `Use the default (${formatFeePercent(platformFee.default_bp)})` : ""}
              value={feeText}
              disabled={isLoadingPlatformFee || feeSaving}
              onChange={(event) => setFeeText(event.target.value)}
              aria-invalid={!parsedFee.ok}
            />
            {!parsedFee.ok ? (
              <p role="alert" className="text-xs font-semibold text-alert-ink">{parsedFee.message}</p>
            ) : (
              <p className="text-xs text-(--lp-muted)">From 0 to {MAX_PLATFORM_FEE_PERCENT}. Leave empty to use the default.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={feeSaving} onClick={() => onFeeTenantChange(null)}>
              Cancel
            </Button>
            <Button variant="forest" pending={feeSaving} disabled={!parsedFee.ok || isLoadingPlatformFee || feeSaving} onClick={handleSaveFee}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={activeModal !== null} onOpenChange={(open) => !open && handleCloseModal()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {activeModal === "suspend" && (
                <>
                  <AlertTriangle className="size-5 text-(--lp-ember)" aria-hidden="true" />
                  Suspend {selectedTenant?.name}
                </>
              )}
              {activeModal === "reactivate" && (
                <>
                  <CheckCircle2 className="size-5 text-(--lp-ink)" aria-hidden="true" />
                  Reactivate {selectedTenant?.name}
                </>
              )}
              {activeModal === "grant" && (
                <>
                  <LifeBuoy className="size-5 text-(--lp-ink)" aria-hidden="true" />
                  Open a support session
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {activeModal === "suspend" &&
                "Suspended businesses cannot process sales, issue receipts, or pair new POS devices until reactivated."}
              {activeModal === "reactivate" &&
                "Reactivating restores all till operations, catalog access, and staff logins immediately."}
              {activeModal === "grant" &&
                `Open a timed support session in ${selectedTenant?.name}. It ends by itself and everything you do is recorded.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {activeModal === "grant" && (
              <div className="space-y-1.5">
                <Label htmlFor="support-duration">How long</Label>
                <Select value={grantDuration} onValueChange={(val) => setGrantDuration(val ?? "60")}>
                  <SelectTrigger id="support-duration" className="w-full">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes (Quick inspection)</SelectItem>
                    <SelectItem value="30">30 minutes (Troubleshooting)</SelectItem>
                    <SelectItem value="60">1 hour (Standard support session)</SelectItem>
                    <SelectItem value="120">2 hours (Extended debugging)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor={reasonInputId}>
                {activeModal === "grant" ? "Reason or ticket number" : "Reason (recorded)"}
              </Label>
              <Input
                id={reasonInputId}
                placeholder={
                  activeModal === "suspend"
                    ? "e.g. Terms violation, requested by compliance authority…"
                    : activeModal === "reactivate"
                      ? "e.g. Compliance documents verified, merchant cleared…"
                      : "e.g. Support ticket #4092: Till sync timeout investigation…"
                }
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" disabled={isSubmitting} onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button
              variant={activeModal === "suspend" ? "destructive" : "forest"}
              disabled={isSubmitting || (activeModal === "suspend" && !reason.trim())}
              onClick={handleConfirmAction}
            >
              {isSubmitting
                ? "Processing…"
                : activeModal === "suspend"
                  ? "Confirm Suspension"
                  : activeModal === "reactivate"
                    ? "Reactivate Business"
                    : "Open session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
