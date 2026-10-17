"use client";

import {
  AlertCircle,
  ArrowLeftRight,
  Boxes,
  MapPin,
  Package,
  Plus,
  Printer,
  Search,
  Tag,
} from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { toast } from "sonner";

import type { TMembershipRole } from "@/interface";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROUTES } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

export type TInventoryTab = "items" | "batches" | "count";

export interface IInventoryItem {
  id: string;
  name: string;
  barcode: string;
  priceMinor: number;
  onHand: number;
  minThreshold: number;
  category?: string;
}

export interface IBatchRecord {
  id: string;
  itemName: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  status: "expired" | "expiring_soon" | "sell_first";
}

export interface IStockCountRow {
  id: string;
  itemName: string;
  systemCount: number;
  counted: number;
}

export interface InventoryViewProps {
  role?: TMembershipRole;
  initialTab?: TInventoryTab;
  items?: IInventoryItem[];
  batches?: IBatchRecord[];
  isLoading?: boolean;
  onAddProduct?: () => void;
  onReceiveStock?: () => void;
  onAdjustStock?: () => void;
  onSubmitCount?: (counts: { id: string; counted: number; variance: number }[]) => void;
}

const DEFAULT_ITEMS: IInventoryItem[] = [
  { id: "1", name: "Paracetamol 500mg (100s)", barcode: "6034000123457", priceMinor: 850, onHand: 6, minThreshold: 24, category: "Pain relief" },
  { id: "2", name: "Panadol Extra", barcode: "5012345678900", priceMinor: 1950, onHand: 48, minThreshold: 20, category: "Pain relief" },
  { id: "3", name: "Amoxicillin 250mg caps", barcode: "6034000987654", priceMinor: 2400, onHand: 3, minThreshold: 20, category: "Antibiotics" },
  { id: "4", name: "Vitamin C 1000mg", barcode: "8901234567893", priceMinor: 3500, onHand: 9, minThreshold: 15, category: "Supplements" },
  { id: "5", name: "ORS sachets", barcode: "2000000000121", priceMinor: 350, onHand: 4, minThreshold: 12, category: "First Aid" },
  { id: "6", name: "Hand sanitizer 250ml", barcode: "6034000555123", priceMinor: 1800, onHand: 36, minThreshold: 10, category: "Personal Care" },
  { id: "7", name: "Nivea Body Lotion 400ml", barcode: "4005808123456", priceMinor: 6200, onHand: 2, minThreshold: 6, category: "Skincare" },
];

const DEFAULT_BATCHES: IBatchRecord[] = [
  { id: "b1", itemName: "Paracetamol 500mg (100s)", batchNumber: "B-2024-001", expiryDate: "2026-11-30", quantity: 6, status: "sell_first" },
  { id: "b2", itemName: "Panadol Extra", batchNumber: "B-2024-088", expiryDate: "2027-05-15", quantity: 48, status: "sell_first" },
  { id: "b3", itemName: "Amoxicillin 250mg caps", batchNumber: "B-2024-012", expiryDate: "2026-10-25", quantity: 3, status: "expiring_soon" },
  { id: "b4", itemName: "Vitamin C 1000mg", batchNumber: "B-2023-991", expiryDate: "2026-09-01", quantity: 9, status: "expired" },
];

export function InventoryView({
  role = "owner",
  initialTab = "items",
  items = DEFAULT_ITEMS,
  batches = DEFAULT_BATCHES,
  isLoading = false,
  onAddProduct,
  onReceiveStock,
  onAdjustStock,
  onSubmitCount,
}: InventoryViewProps) {
  const [activeTab, setActiveTab] = useState<TInventoryTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");

  // Modals state
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [receiveStockOpen, setReceiveStockOpen] = useState(false);

  // Stock count state
  const [countRows, setCountRows] = useState<IStockCountRow[]>(() =>
    items.map((it) => ({
      id: it.id,
      itemName: it.name,
      systemCount: it.onHand,
      counted: it.onHand,
    })),
  );

  useEffect(() => {
    setCountRows(
      items.map((it) => ({
        id: it.id,
        itemName: it.name,
        systemCount: it.onHand,
        counted: it.onHand,
      })),
    );
  }, [items]);

  const searchInputId = useId();

  // Role permissions
  const isCashier = role === "cashier";
  const isManager = role === "manager" || role === "owner" || role === "business_administrator";
  const isStockClerk = role === "stock_clerk";
  const canReceiveStock = isManager || isStockClerk;

  // Handle URL hash changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const h = window.location.hash.replace("#", "");
    if (h === "batches" || h === "count" || h === "items") {
      setActiveTab(h);
    }
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        it.name.toLowerCase().includes(q) ||
        it.barcode.toLowerCase().includes(q) ||
        (it.category && it.category.toLowerCase().includes(q));

      const matchesCategory = categoryFilter === "all" || it.category === categoryFilter;

      const isLow = it.onHand < it.minThreshold;
      const matchesStatus =
        stockStatusFilter === "all" ||
        (stockStatusFilter === "low" && isLow) ||
        (stockStatusFilter === "in_stock" && !isLow);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, categoryFilter, stockStatusFilter]);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const q = searchQuery.toLowerCase();
      return (
        b.itemName.toLowerCase().includes(q) ||
        b.batchNumber.toLowerCase().includes(q) ||
        b.expiryDate.toLowerCase().includes(q)
      );
    });
  }, [batches, searchQuery]);

  const filteredCountRows = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return countRows.filter((row) => row.itemName.toLowerCase().includes(q));
  }, [countRows, searchQuery]);

  // Stock count handlers
  const handleCountChange = (id: string, value: string) => {
    const num = parseInt(value, 10);
    setCountRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, counted: Number.isNaN(num) ? 0 : num } : r)),
    );
  };

  const handleApplyCount = () => {
    const payload = countRows.map((r) => ({
      id: r.id,
      counted: r.counted,
      variance: r.counted - r.systemCount,
    }));
    onSubmitCount?.(payload);
  };

  // DataTable column definitions for Items
  const itemColumns: ColumnDef<IInventoryItem>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Product Item",
        accessorKey: "name",
        sortable: true,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-mint/10 dark:text-mint">
              <Package className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium text-charcoal dark:text-foreground">{row.name}</p>
              {row.category && (
                <p className="text-xs text-stone dark:text-muted-foreground">{row.category}</p>
              )}
            </div>
          </div>
        ),
      },
      {
        id: "barcode",
        header: "Barcode / SKU",
        accessorKey: "barcode",
        cell: ({ row }) => {
          const isInternal = row.barcode.startsWith("2000");
          return (
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-charcoal dark:text-foreground">{row.barcode}</span>
              {isInternal && (
                <Badge variant="outline" className="text-[0.625rem]">Internal</Badge>
              )}
            </div>
          );
        },
      },
      {
        id: "price",
        header: "Unit Price",
        accessorKey: "priceMinor",
        sortable: true,
        cell: ({ row }) => (
          <span className="font-mono font-medium text-charcoal dark:text-foreground">
            {formatGHS(row.priceMinor)}
          </span>
        ),
      },
      {
        id: "onHand",
        header: "Stock on Hand",
        accessorKey: "onHand",
        sortable: true,
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-charcoal dark:text-foreground">
            {row.onHand}
          </span>
        ),
      },
      {
        id: "status",
        header: "Stock Level",
        cell: ({ row }) => {
          const isLow = row.onHand < row.minThreshold;
          return (
            <Badge variant={isLow ? "destructive" : "success"}>
              {isLow ? "Low Stock" : "In Stock"}
            </Badge>
          );
        },
      },
    ],
    [],
  );

  // DataTable column definitions for Batches
  const batchColumns: ColumnDef<IBatchRecord>[] = useMemo(
    () => [
      {
        id: "itemName",
        header: "Product Item",
        accessorKey: "itemName",
        sortable: true,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-mint/10 dark:text-mint">
              <Package className="size-4" aria-hidden="true" />
            </div>
            <p className="font-medium text-charcoal dark:text-foreground">{row.itemName}</p>
          </div>
        ),
      },
      {
        id: "batchNumber",
        header: "Batch No",
        accessorKey: "batchNumber",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-charcoal dark:text-foreground">{row.batchNumber}</span>
        ),
      },
      {
        id: "expiryDate",
        header: "Expiry Date",
        accessorKey: "expiryDate",
        sortable: true,
        cell: ({ row }) => (
          <span
            className={cn(
              "font-mono text-xs font-semibold",
              row.status === "expired" && "text-destructive",
              row.status === "expiring_soon" && "text-amber-600 dark:text-amber-400",
              row.status === "sell_first" && "text-forest dark:text-mint",
            )}
          >
            {row.expiryDate}
          </span>
        ),
      },
      {
        id: "quantity",
        header: "Available Quantity",
        accessorKey: "quantity",
        sortable: true,
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-charcoal dark:text-foreground">
            {row.quantity}
          </span>
        ),
      },
      {
        id: "priority",
        header: "FEFO Status",
        cell: ({ row }) => (
          <Badge
            variant={
              row.status === "expired"
                ? "destructive"
                : row.status === "expiring_soon"
                  ? "outline"
                  : "success"
            }
          >
            {row.status === "expired" && "Expired · Blocked"}
            {row.status === "expiring_soon" && "Expiring Soon"}
            {row.status === "sell_first" && "Sell First"}
          </Badge>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* 1. Header with Eyebrow, Title, Subtext, and Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-forest dark:text-mint">
            Stock Management
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-charcoal dark:text-foreground sm:text-3xl">
            Inventory Catalogue
          </h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            Monitor real-time inventory on hand, reorder thresholds, and FEFO batch expirations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canReceiveStock && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setReceiveStockOpen(true);
                onReceiveStock?.();
              }}
            >
              Receive Stock
            </Button>
          )}

          {isManager && (
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={() => {
                setAddProductOpen(true);
                onAddProduct?.();
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Add Product</span>
            </Button>
          )}
        </div>
      </div>

      {/* Quick Nav Sub-bar */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-stone/15 pb-3 dark:border-border">
        <ButtonLink href={ROUTES.INVENTORY} variant="forest" size="sm">
          <Boxes className="size-4" aria-hidden="true" />
          <span>Product Catalogue</span>
        </ButtonLink>
        <ButtonLink href={ROUTES.INVENTORY_LOCATIONS} variant="outline" size="sm">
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

      {/* Role notice for Cashiers */}
      {isCashier && (
        <div className="rounded-xl border border-stone/20 bg-muted/40 p-3 text-sm text-stone dark:text-muted-foreground">
          View only mode. Stock clerks can receive deliveries and print labels; manual adjustments and transfers require manager authority.
        </div>
      )}

      {/* 2. Search & Filter Controls Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-60 flex-1 sm:max-w-md">
          <label htmlFor={searchInputId} className="sr-only">
            Search inventory
          </label>
          <Input
            id={searchInputId}
            type="search"
            leftIcon={<Search className="size-4 text-stone dark:text-muted-foreground" aria-hidden="true" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === "batches"
                ? "Search batches, item names, or expiry…"
                : activeTab === "count"
                  ? "Search stocktake items…"
                  : "Search items, barcodes, or category…"
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented view switcher with input-style border radius */}
          <div className="flex items-center gap-1 rounded-[12px] border-[1.5px] border-border bg-white p-1 dark:border-border dark:bg-card">
            <Button
              type="button"
              variant={activeTab === "items" ? "forest" : "ghost"}
              size="sm"
              className="h-8 rounded-[8px] px-3.5 text-xs font-semibold"
              onClick={() => setActiveTab("items")}
            >
              Items
            </Button>
            <Button
              type="button"
              variant={activeTab === "batches" ? "forest" : "ghost"}
              size="sm"
              className="h-8 rounded-[8px] px-3.5 text-xs font-semibold"
              onClick={() => setActiveTab("batches")}
            >
              Batches &amp; Expiry
            </Button>
            <Button
              type="button"
              variant={activeTab === "count" ? "forest" : "ghost"}
              size="sm"
              className="h-8 rounded-[8px] px-3.5 text-xs font-semibold"
              onClick={() => setActiveTab("count")}
            >
              Stock Count
            </Button>
          </div>

          {activeTab === "items" && (
            <>
              {categories.length > 0 && (
                <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val ?? "all")}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Select value={stockStatusFilter} onValueChange={(val) => setStockStatusFilter(val ?? "all")}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low">Low Stock</SelectItem>
                </SelectContent>
              </Select>
            </>
          )}

          <ButtonLink href={ROUTES.LABELS} variant="outline" size="sm">
            <Printer className="size-3.5" aria-hidden="true" />
            <span>Labels</span>
          </ButtonLink>
        </div>
      </div>

      {/* 3. TAB 1: ITEMS (Reusable DataTable with Pagination) */}
      {activeTab === "items" && (
        <DataTable
          columns={itemColumns}
          data={filteredItems}
          isLoading={isLoading}
          pageSize={10}
          emptyTitle="No inventory items found"
          emptyDescription="There are no items matching your search query or category filters."
          emptyIcon={<Package className="size-7 text-mint" aria-hidden="true" />}
        />
      )}

      {/* TAB 2: BATCHES & EXPIRY (Reusable DataTable with Pagination) */}
      {activeTab === "batches" && (
        <DataTable
          columns={batchColumns}
          data={filteredBatches}
          isLoading={isLoading}
          pageSize={10}
          emptyTitle="No batch records found"
          emptyDescription="There are no FEFO batches recorded for this location."
          emptyIcon={<Package className="size-7 text-mint" aria-hidden="true" />}
        />
      )}

      {/* TAB 3: STOCK COUNT (Blind Physical Verification) */}
      {activeTab === "count" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
                Blind Stock Verification
              </h2>
              <p className="text-xs text-stone dark:text-muted-foreground">
                Enter counted on-hand units. Variances are automatically calculated and recorded for inventory audit review.
              </p>
            </div>
            {isManager && (
              <Button
                type="button"
                variant="forest"
                size="sm"
                onClick={handleApplyCount}
              >
                Submit Stock Count
              </Button>
            )}
          </div>

          <div className="overflow-x-auto rounded-[1.25rem] border border-stone/20 bg-white dark:border-border dark:bg-card">
            <Table>
              <TableHeader className="bg-stone-50/50 dark:bg-muted/30">
                <TableRow>
                  <TableHead>Product Item</TableHead>
                  <TableHead>System On-Hand</TableHead>
                  <TableHead>Physical Count</TableHead>
                  <TableHead>Variance</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCountRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-stone dark:text-muted-foreground">
                      No stock items found for count reconciliation.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCountRows.map((row) => {
                    const variance = row.counted - row.systemCount;
                    return (
                      <TableRow key={row.id} className="transition-colors hover:bg-muted/40">
                        <TableCell className="font-medium text-charcoal dark:text-foreground">
                          {row.itemName}
                        </TableCell>
                        <TableCell className="font-mono text-charcoal dark:text-foreground">
                          {row.systemCount}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            value={row.counted}
                            onChange={(e) => handleCountChange(row.id, e.target.value)}
                            className="w-24 font-mono text-sm"
                          />
                        </TableCell>
                        <TableCell
                          className={cn(
                            "font-mono font-semibold",
                            variance > 0 && "text-emerald-600 dark:text-emerald-400",
                            variance < 0 && "text-destructive",
                            variance === 0 && "text-stone dark:text-muted-foreground",
                          )}
                        >
                          {variance > 0 ? `+${variance}` : variance}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              variance === 0
                                ? "success"
                                : variance > 0
                                  ? "default"
                                  : "destructive"
                            }
                          >
                            {variance === 0 ? "Exact Match" : variance > 0 ? "Surplus" : "Shortage"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* ADD PRODUCT DIALOG */}
      <Dialog open={addProductOpen} onOpenChange={setAddProductOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Register a retail product or pharmaceutical SKU in your catalog.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold py-2">
            <div className="sm:col-span-2">
              <label className="text-foreground">Product Name</label>
              <Input
                size="sm"
                type="text"
                placeholder="e.g. Paracetamol 500mg (100s)"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-foreground">Barcode / SKU</label>
              <Input
                size="sm"
                type="text"
                placeholder="e.g. 6034000123457"
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <label className="text-foreground">Category</label>
              <Select defaultValue="Pain relief">
                <SelectTrigger size="sm" className="mt-1">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pain relief">Pain relief</SelectItem>
                  <SelectItem value="Antibiotics">Antibiotics</SelectItem>
                  <SelectItem value="Supplements">Supplements</SelectItem>
                  <SelectItem value="First Aid">First Aid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-foreground">Selling Price (GHS)</label>
              <Input
                size="sm"
                type="text"
                placeholder="0.00"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-foreground">Initial Stock</label>
              <Input
                size="sm"
                type="number"
                placeholder="0"
                className="mt-1"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddProductOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={() => {
                setAddProductOpen(false);
                toast.success("Product saved successfully");
              }}
            >
              Save Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* RECEIVE STOCK DELIVERY DIALOG */}
      <Dialog open={receiveStockOpen} onOpenChange={setReceiveStockOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Receive Stock Delivery</DialogTitle>
            <DialogDescription>
              Record incoming wholesale stock and provision batch numbers.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold py-2">
            <div className="sm:col-span-2">
              <label className="text-foreground">Supplier / Wholesaler</label>
              <Input
                size="sm"
                type="text"
                placeholder="e.g. Ernest Chemist Wholesale"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-foreground">Invoice / PO Number</label>
              <Input
                size="sm"
                type="text"
                placeholder="INV-8812"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-foreground">Batch Number</label>
              <Input
                size="sm"
                type="text"
                placeholder="B-2026-X"
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <label className="text-foreground">Expiry Date</label>
              <Input
                size="sm"
                type="date"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-foreground">Quantity Received</label>
              <Input
                size="sm"
                type="number"
                placeholder="50"
                className="mt-1"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReceiveStockOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={() => {
                setReceiveStockOpen(false);
                toast.success("Stock received and updated into inventory");
              }}
            >
              Record Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
