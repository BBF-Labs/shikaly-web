"use client";

import {
  AlertTriangle,
  Clock,
  History,
  LifeBuoy,
  Plus,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import React, { useId, useState } from "react";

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
import type { IAdminSupportGrant, ICreateSupportGrantRequest } from "@/interface";
import { formatDate } from "@/lib/utils";

export interface AdminSupportGrantsCardProps {
  grants: IAdminSupportGrant[];
  isLoading?: boolean;
  onRevokeGrant: (grantId: string) => Promise<void>;
  onCreateGrant: (data: ICreateSupportGrantRequest) => Promise<void>;
}

export function AdminSupportGrantsCard({
  grants,
  isLoading = false,
  onRevokeGrant,
  onCreateGrant,
}: AdminSupportGrantsCardProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<IAdminSupportGrant | null>(null);

  const [businessId, setBusinessId] = useState("");
  const [reason, setReason] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const businessIdInputId = useId();
  const reasonInputId = useId();

  const handleCreate = async () => {
    if (!businessId.trim() || !reason.trim()) return;
    setIsSubmitting(true);
    try {
      await onCreateGrant({
        business_id: businessId.trim(),
        reason: reason.trim(),
        duration_minutes: Number.parseInt(durationMinutes, 10) || 60,
      });
      setCreateOpen(false);
      setBusinessId("");
      setReason("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevokeConfirm = async () => {
    if (!revokeTarget) return;
    setIsSubmitting(true);
    try {
      await onRevokeGrant(revokeTarget.id);
      setRevokeTarget(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Card className="border border-stone/20 bg-card shadow-xs dark:border-border">
        <CardHeader className="flex flex-col gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-mint/10 dark:text-mint">
              <LifeBuoy className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="font-heading text-lg font-bold text-foreground">
                Timed Support Access Grants
              </CardTitle>
              <CardDescription className="text-sm text-stone dark:text-muted-foreground">
                Cryptographically scoped impersonation sessions into merchant environments with strict audit trails.
              </CardDescription>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="forest"
              size="sm"
              onClick={() => setCreateOpen(true)}
              className="h-8 gap-1.5 text-xs font-semibold"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>New Grant</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-5">
          <div className="rounded-xl border border-stone/20 dark:border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-stone-50/50 dark:bg-muted/30">
                <TableRow>
                  <TableHead className="w-[200px]">Business ID</TableHead>
                  <TableHead>Staff Operator</TableHead>
                  <TableHead>Reason & Ticket</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <TableRow key={`skeleton-grant-${idx}`}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-44" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="ml-auto h-8 w-20" /></TableCell>
                    </TableRow>
                  ))
                ) : grants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShieldCheck className="size-8 text-stone/50" aria-hidden="true" />
                        <p className="text-sm font-semibold text-foreground">No active support sessions</p>
                        <p className="text-xs text-stone dark:text-muted-foreground">
                          Support access grants will appear here when an authorized operator initiates customer assistance.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  grants.map((grant) => {
                    const isRevoked = grant.is_revoked || !!grant.revoked_at;
                    const isExpired = grant.is_expired || (!isRevoked && new Date(grant.expires_at) <= new Date());
                    const isActive = !isRevoked && !isExpired;

                    return (
                      <TableRow key={grant.id} className="transition-colors hover:bg-muted/40">
                        <TableCell className="font-mono text-xs text-foreground">
                          {grant.business_name || grant.business_id.slice(0, 13) + "…"}
                        </TableCell>

                        <TableCell>
                          <div className="inline-flex items-center gap-1.5 text-xs text-foreground">
                            <UserCheck className="size-3.5 text-stone" aria-hidden="true" />
                            <span className="font-mono">{grant.platform_user_id.slice(0, 12)}…</span>
                          </div>
                        </TableCell>

                        <TableCell className="text-xs text-foreground max-w-xs truncate">
                          {grant.reason}
                        </TableCell>

                        <TableCell className="font-mono text-xs text-stone dark:text-muted-foreground">
                          {formatDate(grant.expires_at)}
                        </TableCell>

                        <TableCell>
                          {isActive ? (
                            <Badge variant="success" className="gap-1 text-[11px]">
                              <Clock className="size-3" aria-hidden="true" />
                              Active
                            </Badge>
                          ) : isRevoked ? (
                            <Badge variant="destructive" className="gap-1 text-[11px]">
                              <XCircle className="size-3" aria-hidden="true" />
                              Revoked
                            </Badge>
                          ) : (
                            <Badge variant="muted" className="gap-1 text-[11px]">
                              <History className="size-3" aria-hidden="true" />
                              Expired
                            </Badge>
                          )}
                        </TableCell>

                        <TableCell className="text-right">
                          {isActive && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1 text-xs text-destructive hover:bg-destructive/10"
                              onClick={() => setRevokeTarget(grant)}
                            >
                              <XCircle className="size-3.5" aria-hidden="true" />
                              <span>Revoke</span>
                            </Button>
                          )}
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

      {/* Create Support Grant Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LifeBuoy className="size-5 text-primary" aria-hidden="true" />
              Issue Timed Support Grant
            </DialogTitle>
            <DialogDescription>
              Grant temporary platform administrator access into a tenant account for live debugging or customer onboarding.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor={businessIdInputId}>Target Business UUID</Label>
              <Input
                id={businessIdInputId}
                placeholder="e.g. 9ba6dd60-4444-4cb4-a131-7b003a3d5b06"
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="session-duration">Session Duration</Label>
              <Select value={durationMinutes} onValueChange={(val) => setDurationMinutes(val ?? "60")}>
                <SelectTrigger id="session-duration" className="w-full">
                  <SelectValue placeholder="Select session window" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes (Quick check)</SelectItem>
                  <SelectItem value="30">30 minutes (Diagnostics)</SelectItem>
                  <SelectItem value="60">1 hour (Standard support)</SelectItem>
                  <SelectItem value="120">2 hours (Deep investigation)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={reasonInputId}>Operational Justification / Ticket</Label>
              <Input
                id={reasonInputId}
                placeholder="e.g. Zendesk #5281 - Customer reports till thermal printer lock"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" disabled={isSubmitting} onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="forest"
              disabled={isSubmitting || !businessId.trim() || !reason.trim()}
              onClick={handleCreate}
            >
              {isSubmitting ? "Issuing Grant…" : "Grant Timed Access"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revoke Confirm Dialog */}
      <Dialog open={revokeTarget !== null} onOpenChange={(open) => !open && setRevokeTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="size-5" aria-hidden="true" />
              Revoke Support Session Immediately
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke this session? The active operator token will be invalidated immediately.
            </DialogDescription>
          </DialogHeader>

          {revokeTarget && (
            <div className="rounded-lg border border-stone/20 bg-stone-50/50 p-3 text-xs dark:border-border dark:bg-muted/20">
              <p className="font-semibold text-foreground">Session Details</p>
              <p className="font-mono text-stone dark:text-muted-foreground mt-0.5">
                Business: {revokeTarget.business_id}
              </p>
              <p className="text-stone dark:text-muted-foreground mt-0.5">
                Reason: {revokeTarget.reason}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" disabled={isSubmitting} onClick={() => setRevokeTarget(null)}>
              Keep Active
            </Button>
            <Button
              variant="destructive"
              disabled={isSubmitting}
              onClick={handleRevokeConfirm}
            >
              {isSubmitting ? "Revoking…" : "Revoke Session Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
