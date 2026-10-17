"use client";

import {
  Banknote,
  Coins,
  CreditCard,
  Edit2,
  Layers,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import React, { useId, useMemo, useState } from "react";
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
import type {
  IAdminCreatePlanRequest,
  IAdminUpdatePlanRequest,
  IAdminUpsertPriceRequest,
  IPlanPrice,
  ISubscriptionPlan,
} from "@/interface";
import { formatMinorCurrency } from "@/lib/utils";

export interface AdminPlansCardProps {
  plans: ISubscriptionPlan[];
  isLoading?: boolean;
  onCreatePlan: (data: IAdminCreatePlanRequest) => Promise<void>;
  onUpdatePlan: (planId: string, data: IAdminUpdatePlanRequest) => Promise<void>;
  onDeletePlan: (planId: string) => Promise<void>;
  onUpsertPrice: (planId: string, data: IAdminUpsertPriceRequest) => Promise<void>;
  onDeletePrice: (planId: string, priceId: string) => Promise<void>;
}

export function AdminPlansCard({
  plans,
  isLoading = false,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
  onUpsertPrice,
  onDeletePrice,
}: AdminPlansCardProps) {
  const [search, setSearch] = useState("");
  const searchInputId = useId();

  // Create Plan Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newCycle, setNewCycle] = useState("monthly");
  const [newMaxBranches, setNewMaxBranches] = useState("1");
  const [newMaxWarehouses, setNewMaxWarehouses] = useState("0");
  const [newMaxDevices, setNewMaxDevices] = useState("2");
  const [newLeaseDays, setNewLeaseDays] = useState("7");

  // Edit Plan Modal State
  const [editingPlan, setEditingPlan] = useState<ISubscriptionPlan | null>(null);
  const [editName, setEditName] = useState("");
  const [editCycle, setEditCycle] = useState("monthly");
  const [editActive, setEditActive] = useState(true);
  const [editMaxBranches, setEditMaxBranches] = useState("1");
  const [editMaxWarehouses, setEditMaxWarehouses] = useState("0");
  const [editMaxDevices, setEditMaxDevices] = useState("2");
  const [editLeaseDays, setEditLeaseDays] = useState("7");
  const [isUpdating, setIsUpdating] = useState(false);

  // Manage Prices Modal State
  const [pricingPlan, setPricingPlan] = useState<ISubscriptionPlan | null>(null);
  const [priceCurrency, setPriceCurrency] = useState("GHS");
  const [priceAmount, setPriceAmount] = useState("");
  const [isUpsertingPrice, setIsUpsertingPrice] = useState(false);

  // Delete Plan Modal State
  const [deletingPlan, setDeletingPlan] = useState<ISubscriptionPlan | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      const q = search.toLowerCase().trim();
      return p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q);
    });
  }, [plans, search]);

  const handleOpenEdit = (plan: ISubscriptionPlan) => {
    setEditingPlan(plan);
    setEditName(plan.name);
    setEditCycle(plan.billing_cycle);
    setEditActive(plan.active);
    setEditMaxBranches(String(plan.entitlements?.max_branches ?? plan.branches_limit ?? 1));
    setEditMaxWarehouses(String(plan.entitlements?.max_non_branch_locations ?? 0));
    const devices =
      (plan.entitlements?.max_cloud_devices ?? 0) + (plan.entitlements?.max_dual_devices ?? 0) ||
      plan.devices_limit ||
      2;
    setEditMaxDevices(String(devices));
    setEditLeaseDays(String(plan.entitlements?.offline_lease_days ?? 7));
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) {
      toast.error("Code and Name are required");
      return;
    }
    setIsCreating(true);
    try {
      await onCreatePlan({
        code: newCode.trim().toLowerCase(),
        name: newName.trim(),
        billing_cycle: newCycle,
        active: true,
        entitlements: {
          max_branches: parseInt(newMaxBranches, 10) || 1,
          max_non_branch_locations: parseInt(newMaxWarehouses, 10) || 0,
          max_devices: parseInt(newMaxDevices, 10) || 2,
          offline_lease_days: parseInt(newLeaseDays, 10) || 7,
        },
      });
      setIsCreateOpen(false);
      setNewCode("");
      setNewName("");
    } catch {
      // Handled by parent
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    setIsUpdating(true);
    try {
      await onUpdatePlan(editingPlan.id, {
        name: editName.trim(),
        billing_cycle: editCycle,
        active: editActive,
        entitlements: {
          max_branches: parseInt(editMaxBranches, 10) || 1,
          max_non_branch_locations: parseInt(editMaxWarehouses, 10) || 0,
          max_devices: parseInt(editMaxDevices, 10) || 2,
          offline_lease_days: parseInt(editLeaseDays, 10) || 7,
        },
      });
      setEditingPlan(null);
    } catch {
      // Handled by parent
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeletePlan = async () => {
    if (!deletingPlan) return;
    setIsDeleting(true);
    try {
      await onDeletePlan(deletingPlan.id);
      setDeletingPlan(null);
    } catch {
      // Handled by parent
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpsertPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pricingPlan) return;
    const major = parseFloat(priceAmount);
    if (isNaN(major) || major < 0) {
      toast.error("Please enter a valid price amount");
      return;
    }
    setIsUpsertingPrice(true);
    try {
      await onUpsertPrice(pricingPlan.id, {
        currency: priceCurrency,
        price_minor: Math.round(major * 100),
      });
      setPriceAmount("");
    } catch {
      // Handled by parent
    } finally {
      setIsUpsertingPrice(false);
    }
  };

  const handleDeletePrice = async (priceId: string) => {
    if (!pricingPlan) return;
    try {
      await onDeletePrice(pricingPlan.id, priceId);
    } catch {
      // Handled by parent
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-stone dark:text-muted-foreground" />
          <Input
            id={searchInputId}
            placeholder="Search plans by code or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>

        <Button variant="forest" size="sm" onClick={() => setIsCreateOpen(true)}>
          <Plus className="size-4 mr-1.5" />
          <span>New Commercial Tier</span>
        </Button>
      </div>

      {/* Table Card */}
      <div className="overflow-x-auto rounded-[1.25rem] border border-stone/20 bg-white dark:border-border dark:bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">Plan Tier</TableHead>
              <TableHead>Billing</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Entitlements</TableHead>
              <TableHead>Pricing Matrix</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-14" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filteredPlans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Layers className="size-8 text-stone/40" />
                    <p className="font-semibold text-charcoal dark:text-foreground">No plans found</p>
                    <p className="text-xs text-stone dark:text-muted-foreground">
                      Create your commercial subscription tiers to govern merchant feature boundaries.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredPlans.map((plan) => {
                const maxWarehouses = plan.entitlements?.max_non_branch_locations ?? 0;
                const maxBranches = plan.entitlements?.max_branches ?? plan.branches_limit ?? 1;
                const leaseDays = plan.entitlements?.offline_lease_days ?? 7;

                return (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <div>
                        <div className="font-semibold text-charcoal dark:text-foreground">{plan.name}</div>
                        <div className="font-mono text-xs text-stone dark:text-muted-foreground">{plan.code}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-xs font-medium">
                        {plan.billing_cycle}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {plan.active ? (
                        <Badge variant="forest" className="text-[10px]">Active</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">Inactive</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 text-[11px] font-mono text-stone dark:text-muted-foreground">
                        <span className="rounded bg-sand/60 dark:bg-muted/60 px-1.5 py-0.5">
                          {maxBranches} {maxBranches === 1 ? "branch" : "branches"}
                        </span>
                        <span className="rounded bg-sand/60 dark:bg-muted/60 px-1.5 py-0.5">
                          {maxWarehouses} {maxWarehouses === 1 ? "warehouse" : "warehouses"}
                        </span>
                        <span className="rounded bg-sand/60 dark:bg-muted/60 px-1.5 py-0.5">
                          {leaseDays}d lease
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1">
                        {plan.prices && plan.prices.length > 0 ? (
                          plan.prices.map((p) => (
                            <Badge
                              key={p.id}
                              variant="outline"
                              className="font-mono text-[10px] border-border/80"
                            >
                              {p.currency} {formatMinorCurrency(p.price_minor, p.currency)}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-stone italic">No prices set</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            setPricingPlan(plan);
                            setPriceCurrency("GHS");
                            setPriceAmount("");
                          }}
                          title="Configure multi-currency prices"
                        >
                          <Coins className="size-3 mr-1" />
                          <span>Prices</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => handleOpenEdit(plan)}
                          title="Edit tier quotas and details"
                        >
                          <Edit2 className="size-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setDeletingPlan(plan)}
                          className="text-ember hover:text-ember"
                          title="Delete unused plan"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* CREATE PLAN MODAL */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Commercial Subscription Tier</DialogTitle>
            <DialogDescription>
              Create a new pricing tier with strict resource entitlement limits.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePlan} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Tier Code *</Label>
                <Input
                  placeholder="e.g. enterprise-pro"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="mt-1 text-xs font-mono"
                  required
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Tier Name *</Label>
                <Input
                  placeholder="e.g. Enterprise Pro"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold">Billing Cycle *</Label>
              <Select value={newCycle} onValueChange={(val) => setNewCycle(val ?? "monthly")}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="annually">Annually</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border/60">
              <div>
                <Label className="text-xs font-semibold">Max Branches</Label>
                <Input
                  type="number"
                  min="1"
                  value={newMaxBranches}
                  onChange={(e) => setNewMaxBranches(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Max Warehouses</Label>
                <Input
                  type="number"
                  min="0"
                  value={newMaxWarehouses}
                  onChange={(e) => setNewMaxWarehouses(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Max Devices</Label>
                <Input
                  type="number"
                  min="1"
                  value={newMaxDevices}
                  onChange={(e) => setNewMaxDevices(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Offline Lease (Days)</Label>
                <Input
                  type="number"
                  min="0"
                  value={newLeaseDays}
                  onChange={(e) => setNewLeaseDays(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isCreating}>
                Cancel
              </Button>
              <Button type="submit" variant="forest" disabled={isCreating}>
                {isCreating ? "Creating Tier..." : "Create Plan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT PLAN MODAL */}
      <Dialog open={Boolean(editingPlan)} onOpenChange={(open) => !open && setEditingPlan(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Commercial Tier: {editingPlan?.name}</DialogTitle>
            <DialogDescription>
              Adjust tier display name, billing cycle, active status, and resource limits.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdatePlan} className="space-y-4 py-2">
            <div>
              <Label className="text-xs font-semibold">Tier Name *</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Billing Cycle</Label>
                <Select value={editCycle} onValueChange={(val) => setEditCycle(val ?? "monthly")}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="annually">Annually</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-semibold">Catalog Status</Label>
                <Select value={editActive ? "active" : "inactive"} onValueChange={(val) => setEditActive(val === "active")}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active (Visible)</SelectItem>
                    <SelectItem value="inactive">Inactive (Hidden)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border/60">
              <div>
                <Label className="text-xs font-semibold">Max Branches</Label>
                <Input
                  type="number"
                  min="1"
                  value={editMaxBranches}
                  onChange={(e) => setEditMaxBranches(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Max Warehouses</Label>
                <Input
                  type="number"
                  min="0"
                  value={editMaxWarehouses}
                  onChange={(e) => setEditMaxWarehouses(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Max Devices</Label>
                <Input
                  type="number"
                  min="1"
                  value={editMaxDevices}
                  onChange={(e) => setEditMaxDevices(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Offline Lease (Days)</Label>
                <Input
                  type="number"
                  min="0"
                  value={editLeaseDays}
                  onChange={(e) => setEditLeaseDays(e.target.value)}
                  className="mt-1 text-xs font-mono"
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingPlan(null)} disabled={isUpdating}>
                Cancel
              </Button>
              <Button type="submit" variant="forest" disabled={isUpdating}>
                {isUpdating ? "Saving Changes..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MANAGE PRICES MODAL */}
      <Dialog open={Boolean(pricingPlan)} onOpenChange={(open) => !open && setPricingPlan(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage Localized Prices: {pricingPlan?.name}</DialogTitle>
            <DialogDescription>
              Assign localized currency rates for {pricingPlan?.code} ({pricingPlan?.billing_cycle}).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Existing Prices List */}
            <div>
              <Label className="text-xs font-semibold text-stone">Configured Currencies</Label>
              <div className="mt-2 divide-y divide-border/60 rounded-xl border border-border/80">
                {pricingPlan?.prices && pricingPlan.prices.length > 0 ? (
                  pricingPlan.prices.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 text-xs">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono font-bold">
                          {p.currency}
                        </Badge>
                        <span className="font-mono font-semibold text-charcoal dark:text-foreground">
                          {formatMinorCurrency(p.price_minor, p.currency)}
                        </span>
                        <span className="text-stone">({p.price_minor} minor units)</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleDeletePrice(p.id)}
                        className="text-ember hover:text-ember"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-stone italic">
                    No currency rates set yet for this plan tier.
                  </div>
                )}
              </div>
            </div>

            {/* Add or Update Price Form */}
            <form onSubmit={handleUpsertPrice} className="rounded-xl bg-sand/30 dark:bg-muted/30 p-3 border border-border/60 space-y-3">
              <div className="font-semibold text-xs text-charcoal dark:text-foreground">
                Set Localized Price
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Currency</Label>
                  <Select value={priceCurrency} onValueChange={(val) => setPriceCurrency(val ?? "GHS")}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GHS">GHS (Ghanaian Cedi)</SelectItem>
                      <SelectItem value="NGN">NGN (Nigerian Naira)</SelectItem>
                      <SelectItem value="KES">KES (Kenyan Shilling)</SelectItem>
                      <SelectItem value="ZAR">ZAR (South African Rand)</SelectItem>
                      <SelectItem value="USD">USD (US Dollar)</SelectItem>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                      <SelectItem value="GBP">GBP (British Pound)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Price ({priceCurrency})</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 150.00"
                    value={priceAmount}
                    onChange={(e) => setPriceAmount(e.target.value)}
                    className="mt-1 text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" variant="forest" size="xs" disabled={isUpsertingPrice}>
                  {isUpsertingPrice ? "Saving..." : "Upsert Price"}
                </Button>
              </div>
            </form>
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" size="sm" onClick={() => setPricingPlan(null)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION MODAL */}
      <Dialog open={Boolean(deletingPlan)} onOpenChange={(open) => !open && setDeletingPlan(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Plan: {deletingPlan?.name}</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this commercial tier ({deletingPlan?.code})? Plans with
              active merchant subscriptions cannot be deleted.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setDeletingPlan(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeletePlan} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
