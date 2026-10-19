"use client";

import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  Building2,
  MapPin,
  Plus,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";

import type {
  ICreateStockLocationRequest,
  IStockLocation,
  TLocationKind,
  TMembershipRole,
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

export interface StockLocationsViewProps {
  role?: TMembershipRole;
  locations?: IStockLocation[];
  isLoading?: boolean;
  maxWarehouses?: number;
  currentWarehouses?: number;
  countryCode?: string;
  digitalAddressPattern?: string | null;
  onCreateLocation?: (data: ICreateStockLocationRequest) => Promise<unknown>;
  onArchiveLocation?: (locationId: string) => Promise<unknown>;
}

export function StockLocationsView({
  role = "owner",
  locations = [],
  isLoading = false,
  maxWarehouses = 1,
  currentWarehouses = 0,
  countryCode,
  digitalAddressPattern,
  onCreateLocation,
  onArchiveLocation,
}: StockLocationsViewProps) {
  const isOwnerLike = role === "owner" || role === "business_administrator" || role === "manager";
  const isWarehouseQuotaReached = currentWarehouses >= maxWarehouses;
  const isGhana = (countryCode?.toUpperCase() === "GH") || !!digitalAddressPattern;

  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<string>("all");

  // Create Location Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<TLocationKind>("branch_store");
  const [digitalAddress, setDigitalAddress] = useState("");
  const [isSellable, setIsSellable] = useState(true);

  // Archive Confirmation Modal State
  const [locationToArchive, setLocationToArchive] = useState<IStockLocation | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const searchInputId = useId();
  const nameInputId = useId();
  const codeInputId = useId();
  const addressInputId = useId();

  const handleOpenCreateModal = () => {
    setName("");
    setCode("");
    setKind("branch_store");
    setDigitalAddress("");
    setIsSellable(true);
    setIsCreateModalOpen(true);
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Location name is required");
      return;
    }
    if (!onCreateLocation) return;

    setIsSubmitting(true);
    try {
      await onCreateLocation({
        name: name.trim(),
        code: code.trim() || undefined,
        kind,
        digital_address: digitalAddress.trim() || undefined,
        is_sellable: isSellable,
      });
      setIsCreateModalOpen(false);
    } catch {
      // Error is toasted by the caller
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (!locationToArchive || !onArchiveLocation) return;
    setIsArchiving(true);
    try {
      await onArchiveLocation(locationToArchive.id);
      setLocationToArchive(null);
    } catch {
      // Error is toasted by caller
    } finally {
      setIsArchiving(false);
    }
  };

  const filteredLocations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return locations.filter((loc) => {
      const name = (loc.name ?? "").toLowerCase();
      const code = (loc.code ?? "").toLowerCase();
      const digitalAddress = (loc.digital_address ?? "").toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        code.includes(query) ||
        digitalAddress.includes(query);

      const matchesKind =
        kindFilter === "all" ||
        loc.kind === kindFilter ||
        (kindFilter === "sub_location" && (loc.kind === "backroom" || loc.kind === "sub_location")) ||
        (kindFilter === "warehouse" && (loc.kind === "warehouse" || loc.kind === "distribution_center"));

      return matchesSearch && matchesKind;
    });
  }, [locations, searchQuery, kindFilter]);

  const columns: ColumnDef<IStockLocation>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Location",
        accessorKey: "name",
        sortable: true,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-mint/10 dark:text-mint">
              <Building2 className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium text-charcoal dark:text-foreground">{row.name}</p>
              <p className="font-mono text-xs text-stone dark:text-muted-foreground">{row.code || "—"}</p>
            </div>
          </div>
        ),
      },
      {
        id: "kind",
        header: "Type",
        accessorKey: "kind",
        sortable: true,
        cell: ({ row }) => {
          const kindLabels: Record<string, { label: string; variant: "default" | "success" | "outline" | "warning" }> = {
            branch_store: { label: "Storefront", variant: "success" },
            distribution_center: { label: "Distribution Center", variant: "default" },
            warehouse: { label: "Warehouse", variant: "default" },
            backroom: { label: "Reserve Room", variant: "outline" },
            sub_location: { label: "Reserve Room", variant: "outline" },
            quarantine: { label: "Quarantine", variant: "warning" },
            transit: { label: "In Transit", variant: "outline" },
            consignment: { label: "Consignment", variant: "outline" },
            damaged: { label: "Damaged / Held", variant: "warning" },
          };
          const config = kindLabels[row.kind] ?? {
            label: (row.kind || "location").replace(/_/g, " "),
            variant: "outline" as const,
          };
          return (
            <Badge variant={config.variant} className="capitalize">
              {config.label}
            </Badge>
          );
        },
      },
      {
        id: "default",
        header: "Store Designation",
        cell: ({ row }) =>
          row.is_default_for_branch ? (
            <Badge variant="default" className="gap-1">
              <span>Default Store</span>
            </Badge>
          ) : (
            <span className="text-xs text-stone dark:text-muted-foreground">Standard</span>
          ),
      },
      {
        id: "is_sellable",
        header: "POS Availability",
        cell: ({ row }) =>
          row.is_sellable ? (
            <Badge variant="success" className="text-xs">
              Sellable at Till
            </Badge>
          ) : (
            <span className="text-xs text-stone dark:text-muted-foreground">Storage Only</span>
          ),
      },
      {
        id: "digital_address",
        header: "Address",
        cell: ({ row }) =>
          row.digital_address ? (
            <span
              className={
                isGhana && /^[A-Z]{2}-[0-9]{3,4}-[0-9]{4}$/i.test(row.digital_address)
                  ? "font-mono text-xs font-medium text-charcoal dark:text-foreground"
                  : "text-xs text-charcoal dark:text-foreground"
              }
            >
              {row.digital_address}
            </span>
          ) : (
            <span className="text-xs text-stone dark:text-muted-foreground">—</span>
          ),
      },
      {
        id: "actions",
        header: "",
        headerClassName: "text-right",
        className: "text-right",
        cell: ({ row }) =>
          isOwnerLike && !row.is_default_for_branch ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocationToArchive(row)}
              className="text-stone hover:text-destructive dark:text-muted-foreground"
              aria-label={`Archive ${row.name}`}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          ) : null,
      },
    ],
    [isOwnerLike],
  );

  return (
    <div className="space-y-6">
      {/* 1. Header with Eyebrow, Title, Subtext, and CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-forest dark:text-mint">
            Inventory &amp; Warehousing
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-charcoal dark:text-foreground sm:text-3xl">
            Stock Locations
          </h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            Manage physical storefronts, central warehouses, and reserve storage rooms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwnerLike && (
            <Button variant="forest" size="sm" onClick={handleOpenCreateModal}>
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Location</span>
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
        <ButtonLink href={ROUTES.INVENTORY_LOCATIONS} variant="forest" size="sm">
          <MapPin className="size-4" aria-hidden="true" />
          <span>Stock Locations</span>
        </ButtonLink>
        <ButtonLink href={ROUTES.INVENTORY_TRANSFERS} variant="outline" size="sm">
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
            Search stock locations
          </label>
          <Input
            id={searchInputId}
            placeholder={
              isGhana
                ? "Search by name, code, or digital address..."
                : "Search by name, code, or address..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="size-4 text-stone dark:text-muted-foreground" aria-hidden="true" />}
          />
        </div>

        <div className="flex items-center gap-2">
          <Select value={kindFilter} onValueChange={(val) => setKindFilter(val ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All Location Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Location Types</SelectItem>
              <SelectItem value="branch_store">Storefronts</SelectItem>
              <SelectItem value="warehouse">Warehouses</SelectItem>
              <SelectItem value="sub_location">Reserve Rooms</SelectItem>
              <SelectItem value="quarantine">Quarantine</SelectItem>
            </SelectContent>
          </Select>

          <Badge variant="outline">{filteredLocations.length} locations</Badge>
        </div>
      </div>

      {/* 3. Standalone Reusable DataTable with Raw Tailwind Empty State Card */}
      <DataTable
        columns={columns}
        data={filteredLocations}
        isLoading={isLoading}
        pageSize={10}
        emptyTitle="No stock locations found"
        emptyDescription="Add your physical storefronts or central warehouses to track stock movements and inventory across sites."
        emptyIcon={<Building2 className="size-7 text-mint" aria-hidden="true" />}
        emptyAction={
          isOwnerLike ? (
            <Button variant="forest" size="sm" onClick={handleOpenCreateModal}>
              <Plus className="size-4" aria-hidden="true" />
              <span>Add First Location</span>
            </Button>
          ) : undefined
        }
      />

      {/* Add Location Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Stock Location</DialogTitle>
            <DialogDescription>
              Create a new physical inventory location for storing, receiving, or dispensing goods.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveLocation} className="space-y-4 py-2">
            <div>
              <label htmlFor={nameInputId} className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                Name *
              </label>
              <Input
                id={nameInputId}
                placeholder="e.g. Osu Main Store, Spintex Central Hub"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor={codeInputId} className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                Code (Optional)
              </label>
              <Input
                id={codeInputId}
                placeholder="e.g. LOC-OSU-01"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <p className="mt-1 text-xs text-stone dark:text-muted-foreground">
                Leave blank to auto-generate from the location name.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                Location Kind *
              </label>
              <Select value={kind} onValueChange={(val) => setKind((val ?? "branch_store") as TLocationKind)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="branch_store">Storefront (Sales &amp; Dispensing)</SelectItem>
                  <SelectItem value="warehouse">
                    Warehouse (Bulk Storage){isWarehouseQuotaReached ? " — Limit Reached" : ""}
                  </SelectItem>
                  <SelectItem value="sub_location">Reserve Room (Backstock)</SelectItem>
                  <SelectItem value="quarantine">Quarantine (Damaged/Held)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {kind === "warehouse" && isWarehouseQuotaReached && (
              <div className="rounded-xl border border-ember/30 bg-ember/10 p-3 text-xs text-charcoal dark:text-foreground">
                <div className="flex items-center gap-2 font-semibold text-ember">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>Warehouse Limit Reached ({currentWarehouses} of {maxWarehouses})</span>
                </div>
                <p className="mt-1 text-stone dark:text-muted-foreground">
                  Your current subscription tier permits up to {maxWarehouses} standalone warehouse{maxWarehouses === 1 ? "" : "s"}. Upgrade your plan to add more warehouses.
                </p>
                <div className="mt-2.5">
                  <ButtonLink href="/dashboard/settings#plans" variant="outline" size="xs">
                    Upgrade Plan in Settings
                  </ButtonLink>
                </div>
              </div>
            )}

            <div>
              <label htmlFor={addressInputId} className="mb-1 block text-sm font-medium text-charcoal dark:text-foreground">
                {isGhana ? "Digital address / GhanaPost GPS (optional)" : "Location / Street address (optional)"}
              </label>
              <Input
                id={addressInputId}
                placeholder={isGhana ? "e.g. GA-183-9021" : "e.g. 14 Marina Road, Victoria Island"}
                className={isGhana ? "font-mono uppercase" : undefined}
                value={digitalAddress}
                onChange={(e) => setDigitalAddress(e.target.value)}
              />
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-charcoal dark:text-foreground">
                <Checkbox
                  checked={isSellable}
                  onChange={(e) => setIsSellable(e.target.checked)}
                />
                <span>Allow POS tills to sell directly from this location</span>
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
                disabled={isSubmitting || (kind === "warehouse" && isWarehouseQuotaReached)}
              >
                {isSubmitting ? "Creating..." : "Create Location"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Archive Location Confirmation Modal */}
      <Dialog
        open={Boolean(locationToArchive)}
        onOpenChange={(open) => !open && setLocationToArchive(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Archive Stock Location</DialogTitle>
            <DialogDescription>
              Are you sure you want to archive <strong>{locationToArchive?.name}</strong>? Locations
              with active stock on hand cannot be archived until items are transferred.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocationToArchive(null)}
              disabled={isArchiving}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmArchive}
              disabled={isArchiving}
            >
              {isArchiving ? "Archiving..." : "Archive Location"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
