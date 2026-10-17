"use client";

import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Search,
  Tag,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";

import type {
  ICreateStockTransferOrderRequest,
  IReceiveStockTransferRequest,
  IStockLocation,
  IStockTransfer,
  TMembershipRole,
  TTransferStatus,
} from "@/interface";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { type ColumnDef, DataTable } from "@/components/ui/data-table";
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
import { ROUTES } from "@/lib";

export interface StockTransfersViewProps {
  role?: TMembershipRole;
  transfers?: IStockTransfer[];
  locations?: IStockLocation[];
  items?: { id: string; name: string; barcode?: string; onHand?: number; batchId?: string }[];
  isLoading?: boolean;
  onCreateTransfer?: (data: ICreateStockTransferOrderRequest) => Promise<unknown>;
  onDispatchTransfer?: (transferId: string) => Promise<unknown>;
  onReceiveTransfer?: (transferId: string, body?: IReceiveStockTransferRequest) => Promise<unknown>;
  onCancelTransfer?: (transferId: string, reason?: string) => Promise<unknown>;
}

export function StockTransfersView({
  role = "owner",
  transfers = [],
  locations = [],
  items = [],
  isLoading = false,
  onCreateTransfer,
  onDispatchTransfer,
  onReceiveTransfer,
  onCancelTransfer,
}: StockTransfersViewProps) {
  const isOwnerLike = role === "owner" || role === "business_administrator" || role === "manager";

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Create Transfer Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sourceLocationId, setSourceLocationId] = useState("");
  const [destLocationId, setDestLocationId] = useState("");
  const [transferNotes, setTransferNotes] = useState("");
  const [isInstant, setIsInstant] = useState(false);
  const [transferLines, setTransferLines] = useState<{ productId: string; batchId: string; quantity: number }[]>([
    { productId: "", batchId: "default", quantity: 1 },
  ]);

  // Receive Transfer Modal State
  const [transferToReceive, setTransferToReceive] = useState<IStockTransfer | null>(null);
  const [receiveNotes, setReceiveNotes] = useState("");
  const [isReceiving, setIsReceiving] = useState(false);

  // Cancel Transfer Modal State
  const [transferToCancel, setTransferToCancel] = useState<IStockTransfer | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const searchInputId = useId();
  const notesInputId = useId();
  const cancelReasonInputId = useId();
  const receiveNotesInputId = useId();

  const handleOpenCreateModal = () => {
    setSourceLocationId(locations[0]?.id || "");
    setDestLocationId(locations[1]?.id || "");
    setTransferNotes("");
    setIsInstant(false);
    setTransferLines([{ productId: items[0]?.id || "", batchId: items[0]?.batchId || "default", quantity: 1 }]);
    setIsCreateModalOpen(true);
  };

  const handleAddLine = () => {
    setTransferLines((prev) => [
      ...prev,
      { productId: items[0]?.id || "", batchId: items[0]?.batchId || "default", quantity: 1 },
    ]);
  };

  const handleRemoveLine = (index: number) => {
    setTransferLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLineChange = (index: number, field: "productId" | "quantity", val: string | number) => {
    setTransferLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        if (field === "productId") {
          const item = items.find((candidate) => candidate.id === val);
          return {
            ...line,
            productId: String(val),
            batchId: item?.batchId || "default",
          };
        }
        return { ...line, [field]: Number(val) };
      }),
    );
  };

  const handleSaveTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceLocationId || !destLocationId) {
      toast.error("Both source and destination locations must be selected");
      return;
    }
    if (sourceLocationId === destLocationId) {
      toast.error("Source and destination locations cannot be identical");
      return;
    }
    const validLines = transferLines.filter((l) => l.productId && l.quantity > 0);
    if (validLines.length === 0) {
      toast.error("Please add at least one item with a quantity greater than zero");
      return;
    }
    if (!onCreateTransfer) return;

    setIsSubmitting(true);
    try {
      await onCreateTransfer({
        source_location_id: sourceLocationId,
        destination_location_id: destLocationId,
        note: transferNotes.trim() || undefined,
        instant: isInstant,
        items: validLines.map((l) => ({
          product_id: l.productId,
          batch_id: l.batchId || "default",
          quantity: l.quantity,
        })),
      });
      setIsCreateModalOpen(false);
    } catch {
      // Error is toasted by caller
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReceive = async () => {
    if (!transferToReceive || !onReceiveTransfer) return;
    setIsReceiving(true);
    try {
      await onReceiveTransfer(transferToReceive.id, {
        note: receiveNotes.trim() || undefined,
      });
      setTransferToReceive(null);
    } catch {
      // Error is toasted by caller
    } finally {
      setIsReceiving(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!transferToCancel || !onCancelTransfer) return;
    setIsCancelling(true);
    try {
      await onCancelTransfer(transferToCancel.id, cancelReason.trim() || undefined);
      setTransferToCancel(null);
    } catch {
      // Error is toasted by caller
    } finally {
      setIsCancelling(false);
    }
  };

  const locationMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const loc of locations) {
      map.set(loc.id, loc.name);
    }
    return map;
  }, [locations]);

  const filteredTransfers = useMemo(() => {
    return transfers.filter((trf) => {
      const sourceName = locationMap.get(trf.source_location_id) || "";
      const destName = locationMap.get(trf.destination_location_id) || "";
      const q = searchQuery.toLowerCase();
      const refMatches =
        trf.id.toLowerCase().includes(q) ||
        trf.reference_no.toLowerCase().includes(q) ||
        sourceName.toLowerCase().includes(q) ||
        destName.toLowerCase().includes(q);

      const statusMatches = statusFilter === "all" || trf.status === statusFilter;
      return refMatches && statusMatches;
    });
  }, [transfers, searchQuery, statusFilter, locationMap]);

  const columns: ColumnDef<IStockTransfer>[] = useMemo(
    () => [
      {
        id: "reference_no",
        header: "Transfer Reference",
        accessorKey: "reference_no",
        sortable: true,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-mint/10 dark:text-mint">
              <Truck className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-sm font-semibold text-charcoal dark:text-foreground">
                {row.reference_no}
              </p>
              {row.note && (
                <p className="line-clamp-1 text-xs text-stone dark:text-muted-foreground">{row.note}</p>
              )}
            </div>
          </div>
        ),
      },
      {
        id: "route",
        header: "Transfer Route",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-charcoal dark:text-foreground">
              {locationMap.get(row.source_location_id) || "Source"}
            </span>
            <ArrowRight className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
            <span className="font-medium text-forest dark:text-mint">
              {locationMap.get(row.destination_location_id) || "Destination"}
            </span>
          </div>
        ),
      },
      {
        id: "lines",
        header: "Items & Quantity",
        cell: ({ row }) => {
          const lineCount = row.lines?.length || 0;
          const totalQty = row.lines?.reduce((sum, item) => sum + (item.quantity_dispatched || 0), 0) || 0;
          return (
            <div className="text-sm">
              <span className="font-mono font-medium text-charcoal dark:text-foreground">{totalQty} units</span>
              <span className="ml-1 text-xs text-stone dark:text-muted-foreground">
                ({lineCount} {lineCount === 1 ? "line" : "lines"})
              </span>
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        sortable: true,
        cell: ({ row }) => {
          const statusConfigs: Record<
            TTransferStatus,
            { label: string; variant: "outline" | "info" | "success" | "warning" | "destructive"; icon: typeof Clock }
          > = {
            draft: { label: "Draft Order", variant: "outline", icon: Clock },
            in_transit: { label: "In Transit", variant: "info", icon: Truck },
            received: { label: "Received", variant: "success", icon: CheckCircle2 },
            partially_received: { label: "Partial Receipt", variant: "warning", icon: AlertCircle },
            cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
          };
          const config = statusConfigs[row.status] || {
            label: row.status,
            variant: "outline",
            icon: AlertCircle,
          };
          const Icon = config.icon;
          return (
            <Badge variant={config.variant} className="gap-1 capitalize">
              <Icon className="size-3" aria-hidden="true" />
              <span>{config.label}</span>
            </Badge>
          );
        },
      },
      {
        id: "dispatched_at",
        header: "Initiated",
        accessorKey: "created_at",
        sortable: true,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-stone dark:text-muted-foreground">
            {row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        headerClassName: "text-right",
        className: "text-right",
        cell: ({ row }) => {
          if (!isOwnerLike) return null;

          return (
            <div className="flex items-center justify-end gap-1.5">
              {row.status === "draft" && onDispatchTransfer && (
                <Button
                  variant="forest"
                  size="sm"
                  onClick={() => onDispatchTransfer(row.id)}
                  aria-label={`Dispatch transfer ${row.reference_no}`}
                >
                  <Truck className="size-3.5" aria-hidden="true" />
                  <span>Dispatch</span>
                </Button>
              )}

              {row.status === "in_transit" && onReceiveTransfer && (
                <Button
                  variant="forest"
                  size="sm"
                  onClick={() => {
                    setReceiveNotes("");
                    setTransferToReceive(row);
                  }}
                  aria-label={`Receive transfer ${row.reference_no}`}
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  <span>Receive</span>
                </Button>
              )}

              {(row.status === "draft" || row.status === "in_transit") && onCancelTransfer && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCancelReason("");
                    setTransferToCancel(row);
                  }}
                  className="text-stone hover:text-destructive dark:text-muted-foreground"
                  aria-label={`Cancel transfer ${row.reference_no}`}
                >
                  <XCircle className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [isOwnerLike, locationMap, onDispatchTransfer, onReceiveTransfer, onCancelTransfer],
  );

  return (
    <div className="space-y-6">
      {/* 1. Header with Eyebrow, Title, Subtext, and CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-forest dark:text-mint">
            Inter-Location Logistics
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-charcoal dark:text-foreground sm:text-3xl">
            Stock Transfers
          </h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            Coordinate, dispatch, and receive inventory transfers between branches and warehouses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwnerLike && (
            <Button variant="forest" size="sm" onClick={handleOpenCreateModal}>
              <Plus className="size-4" aria-hidden="true" />
              <span>New Transfer Order</span>
            </Button>
          )}
        </div>
      </div>

      {/* Quick Nav Sub-bar */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-stone/15 pb-3 dark:border-border">
        <ButtonLink href={ROUTES.INVENTORY} variant="outline" size="sm">
          <Boxes className="size-4" aria-hidden="true" />
          <span>Product Catalogue</span>
        </ButtonLink>
        <ButtonLink href={ROUTES.INVENTORY_LOCATIONS} variant="outline" size="sm">
          <MapPin className="size-4" aria-hidden="true" />
          <span>Stock Locations</span>
        </ButtonLink>
        <ButtonLink href={ROUTES.INVENTORY_TRANSFERS} variant="forest" size="sm">
          <ArrowLeftRight className="size-4" aria-hidden="true" />
          <span>Inter-Location Transfers</span>
        </ButtonLink>
        <ButtonLink href={ROUTES.LABELS} variant="outline" size="sm">
          <Tag className="size-4" aria-hidden="true" />
          <span>Barcode Labels</span>
        </ButtonLink>
      </div>

      {/* 2. Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-60 flex-1 sm:max-w-md">
          <label htmlFor={searchInputId} className="sr-only">
            Search stock transfers
          </label>
          <Input
            id={searchInputId}
            placeholder="Search by transfer reference, notes, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="size-4 text-stone dark:text-muted-foreground" aria-hidden="true" />}
          />
        </div>

        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft Orders</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="received">Received</SelectItem>
              <SelectItem value="partially_received">Partial Receipt</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Badge variant="outline">{filteredTransfers.length} transfers</Badge>
        </div>
      </div>

      {/* 3. Standalone Reusable DataTable with Raw Tailwind Empty State Card */}
      <DataTable
        columns={columns}
        data={filteredTransfers}
        isLoading={isLoading}
        pageSize={10}
        emptyTitle="No stock transfers found"
        emptyDescription="Create a stock transfer order to reallocate inventory between storefronts or central warehouses."
        emptyIcon={<Truck className="size-7 text-mint" aria-hidden="true" />}
        emptyAction={
          isOwnerLike ? (
            <Button variant="forest" size="sm" onClick={handleOpenCreateModal}>
              <Plus className="size-4" aria-hidden="true" />
              <span>Create Transfer Order</span>
            </Button>
          ) : undefined
        }
      />

      {/* Create Transfer Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>New Stock Transfer Order</DialogTitle>
            <DialogDescription>
              Allocate and move inventory batches between physical locations.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTransfer} className="space-y-4 py-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                  Source Location *
                </label>
                <Select value={sourceLocationId} onValueChange={(val) => setSourceLocationId(val ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select origin" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name} ({loc.kind})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                  Destination Location *
                </label>
                <Select value={destLocationId} onValueChange={(val) => setDestLocationId(val ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations
                      .filter((loc) => loc.id !== sourceLocationId)
                      .map((loc) => (
                        <SelectItem key={loc.id} value={loc.id}>
                          {loc.name} ({loc.kind})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Line items */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-charcoal dark:text-foreground">
                  Transfer Line Items
                </span>
                <Button type="button" variant="outline" size="sm" onClick={handleAddLine}>
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add Line</span>
                </Button>
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {transferLines.map((line, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="flex-1">
                      <Select
                        value={line.productId}
                        onValueChange={(val) => handleLineChange(idx, "productId", val ?? "")}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {items.map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name} ({item.onHand ?? 0} on hand)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="w-24">
                      <Input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={line.quantity}
                        onChange={(e) =>
                          handleLineChange(idx, "quantity", parseInt(e.target.value, 10) || 0)
                        }
                      />
                    </div>

                    {transferLines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveLine(idx)}
                        className="text-stone hover:text-destructive"
                        aria-label={`Remove line ${idx + 1}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor={notesInputId} className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                Transfer Notes (Optional)
              </label>
              <Input
                id={notesInputId}
                placeholder="e.g. Urgent weekend restock for branch dispensary"
                value={transferNotes}
                onChange={(e) => setTransferNotes(e.target.value)}
              />
            </div>

            <div className="pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-charcoal dark:text-foreground">
                <Checkbox
                  checked={isInstant}
                  onChange={(e) => setIsInstant(e.target.checked)}
                />
                <span>Instant Transfer (Bypass in-transit queue if locations share same premises)</span>
              </label>
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="forest" disabled={isSubmitting}>
                {isSubmitting ? "Drafting..." : isInstant ? "Execute Transfer" : "Create Order"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm Receipt Modal */}
      <Dialog
        open={Boolean(transferToReceive)}
        onOpenChange={(open) => !open && setTransferToReceive(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Stock Receipt</DialogTitle>
            <DialogDescription>
              Confirm that incoming inventory for{" "}
              <strong>
                {transferToReceive?.reference_no}
              </strong>{" "}
              has arrived and verified at the destination location.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label htmlFor={receiveNotesInputId} className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                Receipt Verification Notes
              </label>
              <Input
                id={receiveNotesInputId}
                placeholder="e.g. All cartons received intact and verified"
                value={receiveNotes}
                onChange={(e) => setReceiveNotes(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTransferToReceive(null)}
              disabled={isReceiving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="forest"
              onClick={handleConfirmReceive}
              disabled={isReceiving}
            >
              {isReceiving ? "Receiving..." : "Confirm & Restock"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Transfer Modal */}
      <Dialog
        open={Boolean(transferToCancel)}
        onOpenChange={(open) => !open && setTransferToCancel(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancel Stock Transfer</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this transfer? Any allocated items will be released back
              to the source location.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label htmlFor={cancelReasonInputId} className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                Cancellation Reason *
              </label>
              <Input
                id={cancelReasonInputId}
                placeholder="e.g. Duplicate order, vehicle breakdown"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                required
              />
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTransferToCancel(null)}
              disabled={isCancelling}
            >
              Back
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Cancel Transfer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
