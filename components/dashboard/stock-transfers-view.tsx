"use client";

import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  FileDown,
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
  IAuthority,
  ICreateStockTransferOrderRequest,
  IReceiveStockTransferRequest,
  IStockLocation,
  IStockTransfer,
  TMembershipRole,
  TTransferStatus,
} from "@/interface";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { RowActionsMenu } from "@/components/ui/row-actions-menu";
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
import { can, isBusinessAdmin, ROUTES } from "@/lib";

export interface StockTransfersViewProps {
  role?: TMembershipRole;
  authorities?: IAuthority[];
  transfers?: IStockTransfer[];
  locations?: IStockLocation[];
  items?: {
    id: string;
    productId?: string;
    name: string;
    barcode?: string;
    onHand?: number;
    batchId?: string;
  }[];
  isLoading?: boolean;
  onCreateTransfer?: (
    data: ICreateStockTransferOrderRequest,
  ) => Promise<unknown>;
  onDispatchTransfer?: (transferId: string) => Promise<unknown>;
  onReceiveTransfer?: (
    transferId: string,
    body?: IReceiveStockTransferRequest,
  ) => Promise<unknown>;
  onCancelTransfer?: (transferId: string, reason?: string) => Promise<unknown>;
  onDownloadWaybill?: (transfer: IStockTransfer) => void;
  isDownloadingWaybill?: boolean;

  // Server-side / controlled pagination & filters
  currentPage?: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  searchQuery?: string;
  onSearchChange?: (search: string) => void;
  statusFilter?: string;
  onStatusFilterChange?: (status: string) => void;
}

function formatLocationKind(kind?: string): string {
  if (!kind) return "Location";
  switch (kind) {
    case "branch_store":
      return "Branch Store";
    case "warehouse":
      return "Warehouse";
    case "quarantine":
      return "Quarantine";
    default:
      return kind.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
}

export function StockTransfersView({
  role = "owner",
  authorities,
  transfers = [],
  locations = [],
  items = [],
  isLoading = false,
  onCreateTransfer,
  onDispatchTransfer,
  onReceiveTransfer,
  onCancelTransfer,
  onDownloadWaybill,
  isDownloadingWaybill = false,
  currentPage,
  pageSize = 10,
  totalItems,
  onPageChange,
  onPageSizeChange,
  searchQuery: controlledSearch,
  onSearchChange,
  statusFilter: controlledStatus,
  onStatusFilterChange,
}: StockTransfersViewProps) {
  const isOwnerLike = authorities
    ? isBusinessAdmin(authorities) || can(authorities, "inventory.transfer")
    : role === "owner" || role === "business_administrator" || role === "manager";

  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const [internalStatusFilter, setInternalStatusFilter] = useState<string>("all");

  const isServerSide = currentPage !== undefined && onPageChange !== undefined;
  const searchQuery =
    controlledSearch !== undefined ? controlledSearch : internalSearchQuery;
  const statusFilter =
    controlledStatus !== undefined ? controlledStatus : internalStatusFilter;

  const handleSearchChange = (val: string) => {
    if (controlledSearch === undefined) {
      setInternalSearchQuery(val);
    }
    onSearchChange?.(val);
  };

  const handleStatusChange = (val: string) => {
    if (controlledStatus === undefined) {
      setInternalStatusFilter(val);
    }
    onStatusFilterChange?.(val);
  };

  // Create Transfer Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sourceLocationId, setSourceLocationId] = useState("");
  const [destLocationId, setDestLocationId] = useState("");
  const [transferNotes, setTransferNotes] = useState("");
  const [isInstant, setIsInstant] = useState(false);
  const [transferLines, setTransferLines] = useState<
    { productId: string; batchId: string; quantity: number }[]
  >([{ productId: "", batchId: "default", quantity: 1 }]);

  // Receive Transfer Modal State
  const [transferToReceive, setTransferToReceive] =
    useState<IStockTransfer | null>(null);
  const [receiveNotes, setReceiveNotes] = useState("");
  const [isReceiving, setIsReceiving] = useState(false);

  // Cancel Transfer Modal State
  const [transferToCancel, setTransferToCancel] =
    useState<IStockTransfer | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const searchInputId = useId();
  const notesInputId = useId();
  const cancelReasonInputId = useId();
  const receiveNotesInputId = useId();

  // Selected source & destination location objects for accurate SelectValue rendering
  const selectedSource = useMemo(
    () => locations.find((l) => l.id === sourceLocationId),
    [locations, sourceLocationId],
  );

  const availableDestLocations = useMemo(
    () => locations.filter((l) => l.id !== sourceLocationId),
    [locations, sourceLocationId],
  );

  const selectedDest = useMemo(
    () => locations.find((l) => l.id === destLocationId),
    [locations, destLocationId],
  );

  const selectedProductIds = useMemo(() => {
    return new Set(transferLines.map((line) => line.productId).filter(Boolean));
  }, [transferLines]);

  const canAddLine = useMemo(() => {
    return items.length > 0 && selectedProductIds.size < items.length;
  }, [items.length, selectedProductIds.size]);

  const totalTransferUnits = useMemo(() => {
    return transferLines.reduce(
      (sum, line) => sum + (Number(line.quantity) || 0),
      0,
    );
  }, [transferLines]);

  const handleOpenCreateModal = () => {
    const defaultSource = locations[0]?.id || "";
    const defaultDest = locations.find((l) => l.id !== defaultSource)?.id || "";
    setSourceLocationId(defaultSource);
    setDestLocationId(defaultDest);
    setTransferNotes("");
    setIsInstant(false);

    const initialItem = items[0];
    setTransferLines(
      initialItem
        ? [
            {
              productId: initialItem.productId || initialItem.id,
              batchId: initialItem.batchId || "",
              quantity: 1,
            },
          ]
        : [],
    );
    setIsCreateModalOpen(true);
  };

  const handleSourceLocationChange = (val: string) => {
    setSourceLocationId(val);
    if (destLocationId === val) {
      const nextDest = locations.find((l) => l.id !== val)?.id || "";
      setDestLocationId(nextDest);
    }
  };

  const handleAddLine = () => {
    const nextItem = items.find(
      (item) => !selectedProductIds.has(item.productId || item.id),
    );
    if (!nextItem) {
      toast.info(
        "All available products have already been added to this transfer order",
      );
      return;
    }
    setTransferLines((prev) => [
      ...prev,
      {
        productId: nextItem.productId || nextItem.id,
        batchId: nextItem.batchId || "",
        quantity: 1,
      },
    ]);
  };

  const handleRemoveLine = (index: number) => {
    setTransferLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleLineChange = (
    index: number,
    field: "productId" | "quantity",
    val: string | number,
  ) => {
    setTransferLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        if (field === "productId") {
          const item = items.find(
            (candidate) => (candidate.productId || candidate.id) === val,
          );
          return {
            ...line,
            productId: String(val),
            batchId: item?.batchId || "",
          };
        }
        return { ...line, [field]: Math.max(1, Number(val) || 1) };
      }),
    );
  };

  const handleQuantityStep = (index: number, delta: number) => {
    setTransferLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        const newQty = Math.max(1, (line.quantity || 1) + delta);
        return { ...line, quantity: newQty };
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
    const validLines = transferLines.filter(
      (l) => l.productId && l.quantity > 0,
    );
    if (validLines.length === 0) {
      toast.error(
        "Please add at least one item with a quantity greater than zero",
      );
      return;
    }

    const missingBatch = validLines.some((l) => !l.batchId);
    if (missingBatch) {
      toast.error("All selected items must have an assigned stock batch");
      return;
    }

    // Guard against duplicates
    const seenProductIds = new Set<string>();
    for (const line of validLines) {
      if (seenProductIds.has(line.productId)) {
        toast.error(
          "Duplicate items detected in transfer order. Please consolidate line items.",
        );
        return;
      }
      seenProductIds.add(line.productId);
    }

    if (!onCreateTransfer) return;

    setIsSubmitting(true);
    try {
      await onCreateTransfer({
        source_location_id: sourceLocationId,
        destination_location_id: destLocationId,
        notes: transferNotes.trim() || undefined,
        auto_dispatch: isInstant,
        single_step: isInstant,
        lines: validLines.map((l) => ({
          product_id: l.productId,
          batch_id: l.batchId,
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
      await onCancelTransfer(
        transferToCancel.id,
        cancelReason.trim() || undefined,
      );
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
    if (isServerSide) {
      return transfers;
    }
    return transfers.filter((trf) => {
      const sourceName = locationMap.get(trf.source_location_id) || "";
      const destName = locationMap.get(trf.destination_location_id) || "";
      const q = searchQuery.toLowerCase();
      const refMatches =
        trf.id.toLowerCase().includes(q) ||
        trf.reference_no.toLowerCase().includes(q) ||
        sourceName.toLowerCase().includes(q) ||
        destName.toLowerCase().includes(q);

      const statusMatches =
        statusFilter === "all" || trf.status === statusFilter;
      return refMatches && statusMatches;
    });
  }, [transfers, searchQuery, statusFilter, locationMap, isServerSide]);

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
                <p className="line-clamp-1 text-xs text-stone dark:text-muted-foreground">
                  {row.note}
                </p>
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
            <ArrowRight
              className="size-3.5 text-stone dark:text-muted-foreground"
              aria-hidden="true"
            />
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
          const totalQty =
            row.lines?.reduce(
              (sum, item) => sum + (item.quantity_dispatched || 0),
              0,
            ) || 0;
          return (
            <div className="text-sm">
              <span className="font-mono font-medium text-charcoal dark:text-foreground">
                {totalQty} units
              </span>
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
            {
              label: string;
              variant:
                "outline" | "info" | "success" | "warning" | "destructive";
              icon: typeof Clock;
            }
          > = {
            draft: { label: "Draft Order", variant: "outline", icon: Clock },
            in_transit: { label: "In Transit", variant: "info", icon: Truck },
            received: {
              label: "Received",
              variant: "success",
              icon: CheckCircle2,
            },
            partially_received: {
              label: "Partial Receipt",
              variant: "warning",
              icon: AlertCircle,
            },
            cancelled: {
              label: "Cancelled",
              variant: "destructive",
              icon: XCircle,
            },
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
            {row.created_at
              ? new Date(row.created_at).toLocaleDateString()
              : "—"}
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
              <RowActionsMenu
                label={`transfer ${row.reference_no}`}
                actions={[
                  ...(onDownloadWaybill && row.status !== "draft"
                    ? [
                        {
                          label: "Download waybill",
                          icon: (
                            <FileDown className="size-3.5" aria-hidden="true" />
                          ),
                          disabled: isDownloadingWaybill,
                          onSelect: () => onDownloadWaybill(row),
                        },
                      ]
                    : []),
                  ...(row.status === "draft" && onDispatchTransfer
                    ? [
                        {
                          label: "Dispatch",
                          icon: (
                            <Truck className="size-3.5" aria-hidden="true" />
                          ),
                          onSelect: () => onDispatchTransfer(row.id),
                        },
                      ]
                    : []),
                  ...(row.status === "in_transit" && onReceiveTransfer
                    ? [
                        {
                          label: "Receive",
                          icon: (
                            <CheckCircle2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          ),
                          onSelect: () => {
                            setReceiveNotes("");
                            setTransferToReceive(row);
                          },
                        },
                      ]
                    : []),
                  ...((row.status === "draft" || row.status === "in_transit") &&
                  onCancelTransfer
                    ? [
                        {
                          label: "Cancel transfer",
                          icon: (
                            <XCircle className="size-3.5" aria-hidden="true" />
                          ),
                          destructive: true,
                          onSelect: () => {
                            setCancelReason("");
                            setTransferToCancel(row);
                          },
                        },
                      ]
                    : []),
                ]}
              />
              <div className="hidden items-center gap-1.5 sm:flex">
                {onDownloadWaybill && row.status !== "draft" && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isDownloadingWaybill}
                    onClick={() => onDownloadWaybill(row)}
                    aria-label={`Download waybill ${row.reference_no}`}
                  >
                    <FileDown className="size-3.5" aria-hidden="true" />
                    <span>Waybill</span>
                  </Button>
                )}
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

                {(row.status === "draft" || row.status === "in_transit") &&
                  onCancelTransfer && (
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
            </div>
          );
        },
      },
    ],
    [
      isOwnerLike,
      locationMap,
      onDispatchTransfer,
      onReceiveTransfer,
      onCancelTransfer,
      onDownloadWaybill,
      isDownloadingWaybill,
    ],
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
            Coordinate, dispatch, and receive inventory transfers between
            branches and warehouses.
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
        <ButtonLink
          href={ROUTES.INVENTORY_LOCATIONS}
          variant="outline"
          size="sm"
        >
          <MapPin className="size-4" aria-hidden="true" />
          <span>Stock Locations</span>
        </ButtonLink>
        <ButtonLink
          href={ROUTES.INVENTORY_TRANSFERS}
          variant="forest"
          size="sm"
        >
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
            onChange={(e) => handleSearchChange(e.target.value)}
            leftIcon={
              <Search
                className="size-4 text-stone dark:text-muted-foreground"
                aria-hidden="true"
              />
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={statusFilter}
            onValueChange={(val) => handleStatusChange(val ?? "all")}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft Orders</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="received">Received</SelectItem>
              <SelectItem value="partially_received">
                Partial Receipt
              </SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          <Badge variant="outline">
            {totalItems !== undefined ? totalItems : filteredTransfers.length} transfers
          </Badge>
        </div>
      </div>

      {/* 3. Standalone Reusable DataTable with Server/Client Pagination */}
      <DataTable
        columns={columns}
        data={filteredTransfers}
        isLoading={isLoading}
        pageSize={pageSize}
        pageSizeOptions={[10, 25, 50]}
        currentPage={currentPage}
        totalItems={totalItems}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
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
            {/* Warning if fewer than 2 locations exist in business */}
            {locations.length < 2 && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-500/40">
                <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold">
                    Multiple stock locations required:{" "}
                  </span>
                  {locations.length === 0
                    ? "No stock locations found. You need at least two locations (e.g. Warehouse and Store) to transfer stock."
                    : `Only 1 location exists (${locations[0]?.name}). You need at least two locations to transfer stock.`}
                  <div className="mt-2">
                    <ButtonLink
                      href={ROUTES.INVENTORY_LOCATIONS}
                      variant="outline"
                      size="sm"
                      className="bg-white dark:bg-card text-xs h-7 px-2.5"
                    >
                      Manage Stock Locations &rarr;
                    </ButtonLink>
                  </div>
                </div>
              </div>
            )}

            {/* Origin & Destination Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted dark:text-muted-foreground">
                  Source Location *
                </label>
                <Select
                  value={sourceLocationId}
                  onValueChange={(val) => handleSourceLocationChange(val ?? "")}
                  disabled={locations.length === 0}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue
                      placeholder={
                        locations.length === 0
                          ? "No locations found"
                          : "Select origin"
                      }
                    >
                      {selectedSource
                        ? `${selectedSource.name} (${formatLocationKind(selectedSource.kind)})`
                        : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span>{loc.name}</span>
                          <span className="text-xs text-muted dark:text-muted-foreground font-normal">
                            {formatLocationKind(loc.kind)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted dark:text-muted-foreground">
                  Destination Location *
                </label>
                <Select
                  value={destLocationId}
                  onValueChange={(val) => setDestLocationId(val ?? "")}
                  disabled={availableDestLocations.length === 0}
                >
                  <SelectTrigger className="h-11">
                    <SelectValue
                      placeholder={
                        availableDestLocations.length === 0
                          ? "No other location available"
                          : "Select destination"
                      }
                    >
                      {selectedDest
                        ? `${selectedDest.name} (${formatLocationKind(selectedDest.kind)})`
                        : undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {availableDestLocations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span>{loc.name}</span>
                          <span className="text-xs text-muted dark:text-muted-foreground font-normal">
                            {formatLocationKind(loc.kind)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Transfer Line Items Card Section */}
            <div className="rounded-[14px] border-[1.5px] border-border bg-stone/5 dark:bg-muted/10 p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Boxes
                    className="size-4 text-forest dark:text-mint"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-bold text-charcoal dark:text-foreground">
                    Transfer Line Items
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[11px] font-mono px-2 py-0.5"
                  >
                    {transferLines.length}{" "}
                    {transferLines.length === 1 ? "item" : "items"}
                  </Badge>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddLine}
                  disabled={!canAddLine}
                  className="h-8 gap-1.5 text-xs bg-white dark:bg-card"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Add Product</span>
                </Button>
              </div>

              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-white dark:bg-card p-6 text-center text-xs text-stone dark:text-muted-foreground">
                  No inventory products found in stock. Make sure your product
                  catalog has items before creating transfers.
                </div>
              ) : transferLines.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-white dark:bg-card p-6 text-center text-xs text-stone dark:text-muted-foreground">
                  No items added yet. Click &quot;Add Product&quot; to specify
                  products and quantities to transfer.
                </div>
              ) : (
                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {transferLines.map((line, idx) => {
                    const currentItem = items.find(
                      (it) => (it.productId || it.id) === line.productId,
                    );
                    const availableForThisLine = items.filter(
                      (it) =>
                        (it.productId || it.id) === line.productId ||
                        !selectedProductIds.has(it.productId || it.id),
                    );

                    return (
                      <div
                        key={idx}
                        className="rounded-[10px] border-[1.5px] border-border bg-white dark:bg-card p-3 shadow-2xs space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                          {/* Product Select */}
                          <div className="flex-1 min-w-0">
                            <Select
                              value={line.productId}
                              onValueChange={(val) =>
                                handleLineChange(idx, "productId", val ?? "")
                              }
                            >
                              <SelectTrigger className="h-10 text-xs sm:text-sm">
                                <SelectValue placeholder="Choose a product to transfer">
                                  {currentItem ? (
                                    <div className="flex items-center gap-2 truncate">
                                      <span className="font-semibold text-charcoal dark:text-foreground truncate">
                                        {currentItem.name}
                                      </span>
                                      {currentItem.barcode && (
                                        <span className="font-mono text-[11px] text-muted dark:text-muted-foreground shrink-0">
                                          ({currentItem.barcode})
                                        </span>
                                      )}
                                    </div>
                                  ) : undefined}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {availableForThisLine.map((item) => {
                                  const pId = item.productId || item.id;
                                  return (
                                    <SelectItem key={item.id} value={pId}>
                                      <div className="flex items-center justify-between gap-3 w-full">
                                        <span className="font-medium truncate">
                                          {item.name}
                                        </span>
                                        <span className="font-mono text-xs text-forest dark:text-mint shrink-0 font-bold">
                                          {item.onHand ?? 0} in stock
                                        </span>
                                      </div>
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Quantity Controls & Remove */}
                          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                            <div className="flex items-center gap-1 bg-stone/5 dark:bg-muted/30 border border-border rounded-lg p-0.5">
                              <button
                                type="button"
                                onClick={() => handleQuantityStep(idx, -1)}
                                disabled={line.quantity <= 1}
                                className="size-7 inline-flex items-center justify-center rounded-md text-stone hover:bg-stone/10 hover:text-charcoal disabled:opacity-30 disabled:pointer-events-none transition-colors dark:text-muted-foreground dark:hover:text-foreground"
                                aria-label="Decrease quantity"
                              >
                                -
                              </button>
                              <Input
                                type="number"
                                min="1"
                                className="h-7 w-16 text-center font-mono font-bold text-xs p-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
                                value={line.quantity}
                                onChange={(e) =>
                                  handleLineChange(
                                    idx,
                                    "quantity",
                                    parseInt(e.target.value, 10) || 1,
                                  )
                                }
                              />
                              <button
                                type="button"
                                onClick={() => handleQuantityStep(idx, 1)}
                                className="size-7 inline-flex items-center justify-center rounded-md text-stone hover:bg-stone/10 hover:text-charcoal transition-colors dark:text-muted-foreground dark:hover:text-foreground"
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>

                            <span className="text-xs text-muted dark:text-muted-foreground font-mono">
                              units
                            </span>

                            {transferLines.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveLine(idx)}
                                className="size-8 p-0 text-stone hover:text-destructive hover:bg-red-50 dark:hover:bg-red-950/30"
                                aria-label={`Remove line ${idx + 1}`}
                              >
                                <Trash2 className="size-4" aria-hidden="true" />
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* On hand feedback pill */}
                        {currentItem && (
                          <div className="flex items-center justify-between text-[11px] pt-1 text-muted dark:text-muted-foreground border-t border-border/50">
                            <div className="flex items-center gap-1.5">
                              <span className="inline-block size-1.5 rounded-full bg-emerald-500" />
                              <span>Current system on-hand:</span>
                              <span className="font-mono font-semibold text-charcoal dark:text-foreground">
                                {currentItem.onHand ?? 0} units
                              </span>
                            </div>

                            {line.quantity > (currentItem.onHand ?? 0) && (
                              <span className="text-amber-600 dark:text-amber-400 font-medium">
                                Exceeds current stock level
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Total summary row */}
              {transferLines.length > 0 && (
                <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                  <span className="font-medium text-stone dark:text-muted-foreground">
                    Transfer Summary
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted dark:text-muted-foreground">
                      {transferLines.length}{" "}
                      {transferLines.length === 1 ? "item" : "items"}
                    </span>
                    <span className="font-mono font-extrabold text-charcoal dark:text-foreground bg-white dark:bg-card px-2.5 py-1 rounded-[6px] border border-border">
                      {totalTransferUnits} total units
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor={notesInputId}
                className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground"
              >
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
                <span>
                  Instant Transfer (Bypass in-transit queue if locations share
                  same premises)
                </span>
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
              <Button
                type="submit"
                variant="forest"
                disabled={
                  isSubmitting ||
                  locations.length < 2 ||
                  transferLines.length === 0
                }
              >
                {isSubmitting
                  ? "Drafting..."
                  : isInstant
                    ? "Execute Transfer"
                    : "Create Order"}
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
              <strong>{transferToReceive?.reference_no}</strong> has arrived and
              verified at the destination location.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label
                htmlFor={receiveNotesInputId}
                className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground"
              >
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
              Are you sure you want to cancel this transfer? Any allocated items
              will be released back to the source location.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label
                htmlFor={cancelReasonInputId}
                className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground"
              >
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
