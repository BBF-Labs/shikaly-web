"use client";

import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Filter,
  LifeBuoy,
  PowerOff,
  RotateCcw,
  Search,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import React, { useId, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import type { IAdminTenant, ICreateSupportGrantRequest } from "@/interface";
import { cn, formatDate } from "@/lib/utils";

export interface AdminTenantsCardProps {
  tenants: IAdminTenant[];
  isLoading?: boolean;
  onSuspendTenant: (tenantId: string, reason: string) => Promise<void>;
  onReactivateTenant: (tenantId: string, reason: string) => Promise<void>;
  onCreateSupportGrant: (data: ICreateSupportGrantRequest) => Promise<void>;
}

export function AdminTenantsCard({
  tenants,
  isLoading = false,
  onSuspendTenant,
  onReactivateTenant,
  onCreateSupportGrant,
}: AdminTenantsCardProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [activeModal, setActiveModal] = useState<"suspend" | "reactivate" | "grant" | null>(null);
  const [selectedTenant, setSelectedTenant] = useState<IAdminTenant | null>(null);
  const [reason, setReason] = useState("");
  const [grantDuration, setGrantDuration] = useState<string>("60");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      <Card className="border border-stone/20 bg-card shadow-xs dark:border-border">
        <CardHeader className="flex flex-col gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="font-heading text-lg font-bold text-foreground">
              Tenant Business Directory
            </CardTitle>
            <CardDescription className="text-sm text-stone dark:text-muted-foreground">
              Supervise registered businesses, monitor verification status, and manage platform lifecycle.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              {filteredTenants.length} of {tenants.length} businesses
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-5">
          {/* Filters Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Label htmlFor={searchInputId} className="sr-only">
                Search businesses
              </Label>
              <Input
                id={searchInputId}
                type="search"
                placeholder="Search name, code, category…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="size-4 text-stone" aria-hidden="true" />}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="size-4 text-stone" aria-hidden="true" />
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

          {/* Table Container */}
          <div className="rounded-xl border border-stone/20 dark:border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-stone-50/50 dark:bg-muted/30">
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
                        <Building2 className="size-8 text-stone/50" aria-hidden="true" />
                        <p className="text-sm font-semibold text-foreground">No tenant businesses found</p>
                        <p className="text-xs text-stone dark:text-muted-foreground">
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
                      <TableRow key={tenant.id} className="transition-colors hover:bg-muted/40">
                        <TableCell className="py-3.5">
                          <div className="flex flex-col">
                            <span className="font-semibold text-foreground">{tenant.name}</span>
                            <span className="font-mono text-xs text-stone dark:text-muted-foreground">
                              {tenant.business_code} · {tenant.country_code}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="text-xs text-foreground capitalize">
                          {tenant.category} · <span className="font-mono uppercase">{tenant.base_currency}</span>
                        </TableCell>

                        <TableCell>
                          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-foreground">
                            <Smartphone className="size-3.5 text-stone" aria-hidden="true" />
                            <span>{tenant.device_count ?? 1}</span>
                          </div>
                        </TableCell>

                        <TableCell>
                          {isVerified ? (
                            <Badge variant="success" className="gap-1 text-[11px]">
                              <CheckCircle2 className="size-3" aria-hidden="true" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="warning" className="gap-1 text-[11px]">
                              <Clock className="size-3" aria-hidden="true" />
                              Pending KYC
                            </Badge>
                          )}
                        </TableCell>

                        <TableCell>
                          {isSuspended ? (
                            <Badge variant="destructive" className="gap-1 text-[11px]">
                              <ShieldAlert className="size-3" aria-hidden="true" />
                              Suspended
                            </Badge>
                          ) : isPending ? (
                            <Badge variant="warning" className="gap-1 text-[11px]">
                              <Clock className="size-3" aria-hidden="true" />
                              Pending
                            </Badge>
                          ) : (
                            <Badge variant="success" className="gap-1 text-[11px]">
                              <CheckCircle2 className="size-3" aria-hidden="true" />
                              Active
                            </Badge>
                          )}
                        </TableCell>

                        <TableCell className="font-mono text-xs text-stone dark:text-muted-foreground">
                          {formatDate(tenant.created_at)}
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1 text-xs"
                              onClick={() => handleOpenGrant(tenant)}
                            >
                              <LifeBuoy className="size-3.5 text-primary" aria-hidden="true" />
                              <span>Support</span>
                            </Button>

                            {isSuspended ? (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                                onClick={() => handleOpenReactivate(tenant)}
                              >
                                <RotateCcw className="size-3.5" aria-hidden="true" />
                                <span>Reactivate</span>
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1 text-xs text-destructive hover:bg-destructive/10"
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
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={activeModal !== null} onOpenChange={(open) => !open && handleCloseModal()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {activeModal === "suspend" && (
                <>
                  <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
                  Suspend {selectedTenant?.name}
                </>
              )}
              {activeModal === "reactivate" && (
                <>
                  <CheckCircle2 className="size-5 text-emerald-600" aria-hidden="true" />
                  Reactivate {selectedTenant?.name}
                </>
              )}
              {activeModal === "grant" && (
                <>
                  <LifeBuoy className="size-5 text-primary" aria-hidden="true" />
                  Issue Support Session
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {activeModal === "suspend" &&
                "Suspended businesses cannot process sales, issue receipts, or pair new POS devices until reactivated."}
              {activeModal === "reactivate" &&
                "Reactivating restores all till operations, catalog access, and staff logins immediately."}
              {activeModal === "grant" &&
                `Issue a cryptographically timed support impersonation session into ${selectedTenant?.name}. All actions are audit-logged.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {activeModal === "grant" && (
              <div className="space-y-1.5">
                <Label htmlFor="support-duration">Session Duration</Label>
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
                {activeModal === "grant" ? "Operational Reason & Ticket #" : "Mandatory Reason / Audit Note"}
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
            <DialogClose render={<Button variant="outline" disabled={isSubmitting} />}>
              Cancel
            </DialogClose>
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
                    : "Authorize Support Session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
