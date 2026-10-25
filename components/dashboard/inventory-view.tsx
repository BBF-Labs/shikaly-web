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
  RotateCcw,
  Sliders,
  PackagePlus,
  LoaderCircle,
} from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

import type {
  IAdjustStockRequest,
  IAuthority,
  ICreateProductRequest,
  IReceiveBatchRequest,
  TMembershipRole,
  TStockAdjustmentReason,
} from "@/interface";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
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
import {
  can,
  formatDayISO,
  isBusinessAdmin,
  majorToMinor,
  normalizeCategoryName,
  ROUTES,
} from "@/lib";
import { cn } from "@/lib/utils";
import { CategoryCombobox } from "./category-combobox";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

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
  authorities?: IAuthority[];
  initialTab?: TInventoryTab;
  businessType?: string | null;
  categories?: (string | { id?: string; name: string; slug?: string })[];
  items?: IInventoryItem[];
  batches?: IBatchRecord[];
  isLoading?: boolean;
  onAddProduct?: (data: ICreateProductRequest) => Promise<unknown> | void;
  isAddingProduct?: boolean;
  onReceiveStock?: (data: IReceiveBatchRequest) => Promise<unknown> | void;
  isReceivingStock?: boolean;
  onAdjustStockSubmit?: (data: IAdjustStockRequest) => Promise<unknown> | void;
  isAdjustingStock?: boolean;
  onAdjustStock?: () => void;
  onSubmitCount?: (payload: {
    counts: { id: string; counted: number; variance: number }[];
    reason: TStockAdjustmentReason;
    note?: string;
  }) => void;

  // Controlled pagination for Items
  itemPage?: number;
  itemPageSize?: number;
  itemTotal?: number;
  onItemPageChange?: (page: number) => void;
  onItemPageSizeChange?: (pageSize: number) => void;
  searchQuery?: string;
  onSearchChange?: (search: string) => void;
  categoryFilter?: string;
  onCategoryFilterChange?: (category: string) => void;

  // Controlled pagination for Batches
  batchPage?: number;
  batchPageSize?: number;
  batchTotal?: number;
  onBatchPageChange?: (page: number) => void;
  onBatchPageSizeChange?: (pageSize: number) => void;
}

const DEFAULT_ITEMS: IInventoryItem[] = [];
const DEFAULT_CATEGORIES: (string | { id?: string; name: string; slug?: string })[] = [];
const DEFAULT_BATCHES: IBatchRecord[] = [];

export function InventoryView({
  role = "owner",
  authorities,
  initialTab = "items",
  businessType = "retail",
  categories: categoriesProp = DEFAULT_CATEGORIES,
  items = DEFAULT_ITEMS,
  batches = DEFAULT_BATCHES,
  isLoading = false,
  onAddProduct,
  isAddingProduct = false,
  onReceiveStock,
  isReceivingStock = false,
  onAdjustStockSubmit,
  isAdjustingStock = false,
  onAdjustStock,
  onSubmitCount,
  itemPage,
  itemPageSize = 10,
  itemTotal,
  onItemPageChange,
  onItemPageSizeChange,
  searchQuery: controlledSearch,
  onSearchChange,
  categoryFilter: controlledCategory,
  onCategoryFilterChange,
  batchPage,
  batchPageSize = 10,
  batchTotal,
  onBatchPageChange,
  onBatchPageSizeChange,
}: InventoryViewProps) {
  const { currency, exponent, format: formatPrice } = useBusinessCurrency();
  const { has } = useBusinessCapabilities();
  const tracksBatchExpiry = has("batch_expiry");
  const [activeTab, setActiveTab] = useState<TInventoryTab>(initialTab);
  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const [internalCategoryFilter, setInternalCategoryFilter] = useState("all");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");

  const isServerSideItems = itemPage !== undefined && onItemPageChange !== undefined;
  const isServerSideBatches = batchPage !== undefined && onBatchPageChange !== undefined;

  const searchQuery = controlledSearch !== undefined ? controlledSearch : internalSearchQuery;
  const categoryFilter = controlledCategory !== undefined ? controlledCategory : internalCategoryFilter;

  const handleSearchChange = (val: string) => {
    if (controlledSearch === undefined) {
      setInternalSearchQuery(val);
    }
    onSearchChange?.(val);
  };

  const handleCategoryChange = (val: string) => {
    if (controlledCategory === undefined) {
      setInternalCategoryFilter(val);
    }
    onCategoryFilterChange?.(val);
  };

  // Modals state
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [receiveStockOpen, setReceiveStockOpen] = useState(false);
  const [adjustStockOpen, setAdjustStockOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  // Add Product form state
  const [newProductName, setNewProductName] = useState("");
  const [newProductSku, setNewProductSku] = useState("");
  const [newProductBarcode, setNewProductBarcode] = useState("");
  const [newProductAutoBarcode, setNewProductAutoBarcode] = useState(true);
  const [newProductCategory, setNewProductCategory] = useState("");
  const [newProductCategoryId, setNewProductCategoryId] = useState<string | undefined>();
  const [newProductPriceGhs, setNewProductPriceGhs] = useState("");
  const [newProductCostPriceGhs, setNewProductCostPriceGhs] = useState("");
  const [newProductThreshold, setNewProductThreshold] = useState("10");
  const [newProductTracksBatches, setNewProductTracksBatches] = useState(true);

  // Receive Stock form state
  const [receiveProductId, setReceiveProductId] = useState("");
  const [receiveBatchNo, setReceiveBatchNo] = useState("");
  const [receiveExpiresOn, setReceiveExpiresOn] = useState("");
  const [todayISO] = useState(() => formatDayISO(new Date()));
  const [receiveQuantity, setReceiveQuantity] = useState("");
  const [receiveCostPriceGhs, setReceiveCostPriceGhs] = useState("");
  const [receiveSupplier, setReceiveSupplier] = useState("");
  const [receiveInvoiceNo, setReceiveInvoiceNo] = useState("");

  // Adjust Stock form state
  const [adjustProductId, setAdjustProductId] = useState("");
  const [adjustDelta, setAdjustDelta] = useState("");
  const [adjustReason, setAdjustReason] = useState<TStockAdjustmentReason>("damage");
  const [adjustNote, setAdjustNote] = useState("");

  // Stock count state
  const [countReason, setCountReason] = useState<TStockAdjustmentReason>("count");
  const [countNote, setCountNote] = useState("");
  const [countRows, setCountRows] = useState<IStockCountRow[]>(() =>
    items.map((it) => ({
      id: it.id,
      itemName: it.name,
      systemCount: it.onHand,
      counted: it.onHand,
    })),
  );

  useEffect(() => {
    if (!items || items.length === 0) {
      setCountRows((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    setCountRows((prev) => {
      if (
        prev.length === items.length &&
        prev.every((r, idx) => r.id === items[idx].id && r.systemCount === items[idx].onHand)
      ) {
        return prev;
      }
      return items.map((it) => ({
        id: it.id,
        itemName: it.name,
        systemCount: it.onHand,
        counted: it.onHand,
      }));
    });
  }, [items]);

  const searchInputId = useId();

  // Role & permission evaluation
  const isManagerLike = role === "manager" || role === "owner" || role === "business_administrator";
  const isStockClerkLike = role === "stock_clerk";
  const canReceiveStock =
    authorities && authorities.length > 0
      ? can(authorities, "inventory.adjust") ||
        can(authorities, "inventory.transfer") ||
        can(authorities, "*") ||
        isBusinessAdmin(authorities)
      : isManagerLike || isStockClerkLike;
  const isManager =
    authorities && authorities.length > 0
      ? can(authorities, "catalog.products.manage") ||
        can(authorities, "*") ||
        isBusinessAdmin(authorities)
      : isManagerLike;
  const isCashier =
    authorities && authorities.length > 0
      ? !isManager && !canReceiveStock
      : role === "cashier";

  // Handle URL hash changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const h = window.location.hash.replace("#", "");
    if ((h === "batches" && tracksBatchExpiry) || h === "count" || h === "items") {
      setActiveTab(h);
    }
  }, [tracksBatchExpiry]);

  const existingCategoryList = useMemo(() => {
    const list: Array<{ id?: string; name: string; slug?: string }> = [];
    const seen = new Set<string>();

    for (const cat of categoriesProp) {
      const name = typeof cat === "string" ? cat : cat.name;
      const normalized = normalizeCategoryName(name);
      const key = normalized.toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        list.push(typeof cat === "string" ? { name: normalized } : { ...cat, name: normalized });
      }
    }

    for (const item of items) {
      if (item.category) {
        const normalized = normalizeCategoryName(item.category);
        const key = normalized.toLowerCase();
        if (key && !seen.has(key)) {
          seen.add(key);
          list.push({ name: normalized });
        }
      }
    }

    return list;
  }, [items, categoriesProp]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.category) set.add(normalizeCategoryName(item.category));
    }
    for (const cat of existingCategoryList) {
      set.add(cat.name);
    }
    return Array.from(set).sort();
  }, [items, existingCategoryList]);

  const filteredItems = useMemo(() => {
    if (isServerSideItems) {
      return items;
    }
    return items.filter((it) => {
      const q = searchQuery.toLowerCase();
      const itCategoryNormalized = it.category ? normalizeCategoryName(it.category) : "General";
      const matchesSearch =
        it.name.toLowerCase().includes(q) ||
        it.barcode.toLowerCase().includes(q) ||
        itCategoryNormalized.toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === "all" ||
        itCategoryNormalized.toLowerCase() === categoryFilter.toLowerCase();

      const isLow = it.onHand < it.minThreshold;
      const matchesStatus =
        stockStatusFilter === "all" ||
        (stockStatusFilter === "low" && isLow) ||
        (stockStatusFilter === "in_stock" && !isLow);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, categoryFilter, stockStatusFilter, isServerSideItems]);

  const filteredBatches = useMemo(() => {
    if (isServerSideBatches) {
      return batches;
    }
    return batches.filter((b) => {
      const q = searchQuery.toLowerCase();
      return (
        b.itemName.toLowerCase().includes(q) ||
        b.batchNumber.toLowerCase().includes(q) ||
        b.expiryDate.toLowerCase().includes(q)
      );
    });
  }, [batches, searchQuery, isServerSideBatches]);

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
    if (["damage", "expiry", "adjustment"].includes(countReason) && !countNote.trim()) {
      toast.error("Please provide an audit note explaining the adjustment reason");
      return;
    }
    const payload = countRows.map((r) => ({
      id: r.id,
      counted: r.counted,
      variance: r.counted - r.systemCount,
    }));
    onSubmitCount?.({
      counts: payload,
      reason: countReason,
      note: countNote.trim() || undefined,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName.trim()) {
      toast.error("Please enter a product name");
      return;
    }
    const priceNum = parseFloat(newProductPriceGhs) || 0;
    const costPriceNum = newProductCostPriceGhs ? parseFloat(newProductCostPriceGhs) : undefined;
    const normalizedCategory = normalizeCategoryName(newProductCategory);
    const payload: ICreateProductRequest = {
      name: newProductName.trim(),
      sku: newProductSku.trim() || undefined,
      barcode: newProductAutoBarcode ? undefined : (newProductBarcode.trim() || undefined),
      auto_generate_barcode: newProductAutoBarcode,
      category_name: normalizedCategory || undefined,
      category_id: newProductCategoryId || undefined,
      retail_price_minor: majorToMinor(priceNum, exponent),
      cost_price_minor: costPriceNum !== undefined ? majorToMinor(costPriceNum, exponent) : undefined,
      low_stock_threshold: parseInt(newProductThreshold, 10) || 10,
      tracks_batches: tracksBatchExpiry ? newProductTracksBatches : undefined,
    };
    try {
      await onAddProduct?.(payload);
      setAddProductOpen(false);
      setNewProductName("");
      setNewProductSku("");
      setNewProductBarcode("");
      setNewProductCategory("");
      setNewProductCategoryId(undefined);
      setNewProductPriceGhs("");
      setNewProductCostPriceGhs("");
    } catch {
      // Error handled by parent
    }
  };

  const handleRecordStockReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = receiveProductId || selectedProductId || (items[0]?.id ?? "");
    if (!pid) {
      toast.error("Please select a product");
      return;
    }
    if (tracksBatchExpiry && !receiveExpiresOn) {
      toast.error("Please select an expiry date");
      return;
    }
    const qty = parseInt(receiveQuantity, 10);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Please enter a valid received quantity");
      return;
    }
    const costNum = receiveCostPriceGhs ? parseFloat(receiveCostPriceGhs) : null;
    const noteText = [receiveSupplier.trim(), receiveInvoiceNo.trim()].filter(Boolean).join(" - ") || undefined;
    const batchNo = receiveBatchNo.trim() || uuidv4();
    const payload: IReceiveBatchRequest = {
      branch_id: "",
      product_id: pid,
      batch_no: batchNo,
      expires_on: tracksBatchExpiry ? receiveExpiresOn : null,
      quantity: qty,
      cost_price: costNum,
      note: noteText,
    };
    try {
      await onReceiveStock?.(payload);
      setReceiveStockOpen(false);
      setReceiveBatchNo("");
      setReceiveExpiresOn("");
      setReceiveQuantity("");
      setReceiveCostPriceGhs("");
      setReceiveSupplier("");
      setReceiveInvoiceNo("");
    } catch {
      // Error handled by parent
    }
  };

  const handleRecordAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = adjustProductId || selectedProductId || (items[0]?.id ?? "");
    if (!pid) {
      toast.error("Please select a product");
      return;
    }
    const delta = parseInt(adjustDelta, 10);
    if (isNaN(delta) || delta === 0) {
      toast.error("Please enter a non-zero adjustment delta");
      return;
    }
    if (!adjustNote.trim()) {
      toast.error("Adjustment note is required explaining the stock delta");
      return;
    }
    const payload: IAdjustStockRequest = {
      branch_id: "",
      product_id: pid,
      quantity_delta: delta,
      reason: adjustReason,
      note: adjustNote.trim(),
    };
    try {
      await onAdjustStockSubmit?.(payload);
      setAdjustStockOpen(false);
      setAdjustDelta("");
      setAdjustNote("");
    } catch {
      // Error handled by parent
    }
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
            {formatPrice(row.priceMinor)}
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
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          if (!canReceiveStock && !isManager) return null;
          return (
            <div className="flex items-center justify-end gap-1.5">
              {canReceiveStock && (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    setSelectedProductId(row.id);
                    setReceiveProductId(row.id);
                    setReceiveStockOpen(true);
                  }}
                  title="Receive new delivery batch for this item"
                >
                  Receive
                </Button>
              )}
              {isManager && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setSelectedProductId(row.id);
                    setAdjustProductId(row.id);
                    setAdjustStockOpen(true);
                  }}
                  title="Adjust on-hand stock count or report damage"
                >
                  Adjust
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [canReceiveStock, isManager],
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
            {row.status === "expired"
              ? "Expired · Blocked"
              : row.status === "expiring_soon"
                ? "Expiring Soon"
                : "Sell First"}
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
            {tracksBatchExpiry
              ? "Monitor real-time inventory on hand, reorder thresholds, and batch expirations."
              : "Monitor real-time inventory on hand and reorder thresholds."}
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
              }}
            >
              <PackagePlus className="size-4" aria-hidden="true" />
              <span>Receive Stock</span>
            </Button>
          )}

          {isManager && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setAdjustStockOpen(true);
                onAdjustStock?.();
              }}
            >
              <Sliders className="size-4" aria-hidden="true" />
              <span>Adjust Stock</span>
            </Button>
          )}

          {isManager && (
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={() => {
                setAddProductOpen(true);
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
            onChange={(e) => handleSearchChange(e.target.value)}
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
            {tracksBatchExpiry && (
              <Button
                type="button"
                variant={activeTab === "batches" ? "forest" : "ghost"}
                size="sm"
                className="h-8 rounded-[8px] px-3.5 text-xs font-semibold"
                onClick={() => setActiveTab("batches")}
              >
                Batches &amp; Expiry
              </Button>
            )}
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
                <div className="w-44">
                  <CategoryCombobox
                    value={categoryFilter}
                    onChange={(val) => handleCategoryChange(val || "all")}
                    existingCategories={categories}
                    businessType={businessType}
                    placeholder="All Categories"
                    allowAll
                    allowCustom={false}
                    size="sm"
                  />
                </div>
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

      {/* 3. TAB 1: ITEMS (Reusable DataTable with Server/Client Pagination) */}
      {activeTab === "items" && (
        <DataTable
          columns={itemColumns}
          data={filteredItems}
          isLoading={isLoading}
          pageSize={itemPageSize}
          pageSizeOptions={[10, 25, 50]}
          currentPage={itemPage}
          totalItems={itemTotal}
          onPageChange={onItemPageChange}
          onPageSizeChange={onItemPageSizeChange}
          emptyTitle="No inventory items found"
          emptyDescription="There are no items matching your search query or category filters."
          emptyIcon={<Package className="size-7 text-mint" aria-hidden="true" />}
        />
      )}

      {/* TAB 2: BATCHES & EXPIRY (Reusable DataTable with Server/Client Pagination) */}
      {activeTab === "batches" && tracksBatchExpiry && (
        <DataTable
          columns={batchColumns}
          data={filteredBatches}
          isLoading={isLoading}
          pageSize={batchPageSize}
          pageSizeOptions={[10, 25, 50]}
          currentPage={batchPage}
          totalItems={batchTotal}
          onPageChange={onBatchPageChange}
          onPageSizeChange={onBatchPageSizeChange}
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

          {isManager && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl border border-stone/20 bg-stone-50/50 dark:border-border dark:bg-muted/20">
              <div>
                <label htmlFor="count-reason" className="text-xs font-bold text-foreground">
                  Adjustment Reason *
                </label>
                <Select
                  value={countReason}
                  onValueChange={(val) => {
                    if (val) setCountReason(val as TStockAdjustmentReason);
                  }}
                >
                  <SelectTrigger id="count-reason" size="sm" className="mt-1 bg-white dark:bg-card">
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="count">Physical count reconciliation</SelectItem>
                    <SelectItem value="adjustment">Discrepancy / General adjustment</SelectItem>
                    <SelectItem value="damage">Damaged or broken stock</SelectItem>
                    {tracksBatchExpiry && <SelectItem value="expiry">Expired batch disposal</SelectItem>}
                    <SelectItem value="receipt">Stock receipt / Restock</SelectItem>
                    <SelectItem value="return">Customer return</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="count-note" className="text-xs font-bold text-foreground">
                  Audit Note {["damage", "expiry", "adjustment"].includes(countReason) ? "*" : "(optional)"}
                </label>
                <Input
                  id="count-note"
                  size="sm"
                  type="text"
                  value={countNote}
                  onChange={(e) => setCountNote(e.target.value)}
                  placeholder={
                    ["damage", "expiry", "adjustment"].includes(countReason)
                      ? "Explanation note is required for this reason"
                      : "e.g. Q4 warehouse physical inventory audit"
                  }
                  className="mt-1 bg-white dark:bg-card"
                />
              </div>
            </div>
          )}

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
              Register a product in your catalog with prices and barcodes.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProduct}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold py-2">
              <div className="sm:col-span-2">
                <label htmlFor="inv-add-name" className="text-foreground">Product Name *</label>
                <Input
                  id="inv-add-name"
                  size="sm"
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 500mg (100s)"
                  className="mt-1"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-add-sku" className="text-foreground">SKU / Code</label>
                <Input
                  id="inv-add-sku"
                  size="sm"
                  type="text"
                  placeholder="e.g. PARA-500"
                  className="mt-1 font-mono uppercase"
                  value={newProductSku}
                  onChange={(e) => setNewProductSku(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-add-category" className="text-foreground">Category</label>
                <CategoryCombobox
                  id="inv-add-category"
                  value={newProductCategory}
                  onChange={(val, catId) => {
                    setNewProductCategory(val);
                    setNewProductCategoryId(catId);
                  }}
                  businessType={businessType}
                  existingCategories={existingCategoryList}
                  placeholder="Search or enter category…"
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between rounded-xl border border-stone/15 p-2.5 bg-muted/20">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="inv-add-autobarcode"
                    checked={newProductAutoBarcode}
                    onChange={(e) => setNewProductAutoBarcode(e.target.checked)}
                  />
                  <label htmlFor="inv-add-autobarcode" className="text-xs font-medium cursor-pointer">
                    Auto-generate unique GS1/EAN barcode
                  </label>
                </div>
              </div>

              {!newProductAutoBarcode && (
                <div className="sm:col-span-2">
                  <label htmlFor="inv-add-barcode" className="text-foreground">Manual Barcode</label>
                  <Input
                    id="inv-add-barcode"
                    size="sm"
                    type="text"
                    placeholder="e.g. 6034000123457"
                    className="mt-1 font-mono"
                    value={newProductBarcode}
                    onChange={(e) => setNewProductBarcode(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label htmlFor="inv-add-price" className="text-foreground">Retail Selling Price{currency ? ` (${currency})` : ""} *</label>
                <Input
                  id="inv-add-price"
                  size="sm"
                  type="number"
                  step={exponent === 0 ? "1" : `0.${"0".repeat(exponent - 1)}1`}
                  min="0"
                  required
                  placeholder="0.00"
                  className="mt-1 font-mono"
                  value={newProductPriceGhs}
                  onChange={(e) => setNewProductPriceGhs(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-add-cost" className="text-foreground">Cost / Purchase Price{currency ? ` (${currency})` : ""}</label>
                <Input
                  id="inv-add-cost"
                  size="sm"
                  type="number"
                  step={exponent === 0 ? "1" : `0.${"0".repeat(exponent - 1)}1`}
                  min="0"
                  placeholder="0.00"
                  className="mt-1 font-mono"
                  value={newProductCostPriceGhs}
                  onChange={(e) => setNewProductCostPriceGhs(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-add-threshold" className="text-foreground">Low Stock Alert Level</label>
                <Input
                  id="inv-add-threshold"
                  size="sm"
                  type="number"
                  min="0"
                  placeholder="10"
                  className="mt-1"
                  value={newProductThreshold}
                  onChange={(e) => setNewProductThreshold(e.target.value)}
                />
              </div>

              {tracksBatchExpiry && (
                <div className="flex items-center gap-2 pt-6">
                  <Checkbox
                    id="inv-add-batches"
                    checked={newProductTracksBatches}
                    onChange={(e) => setNewProductTracksBatches(e.target.checked)}
                  />
                  <label htmlFor="inv-add-batches" className="text-xs font-medium cursor-pointer">
                    Track batch numbers & expiries
                  </label>
                </div>
              )}
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAddProductOpen(false)}
                disabled={isAddingProduct}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                size="sm"
                disabled={isAddingProduct}
              >
                {isAddingProduct ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin mr-1.5" aria-hidden="true" />
                    <span>Saving Product…</span>
                  </>
                ) : (
                  <span>Save Product</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* RECEIVE STOCK DELIVERY DIALOG */}
      <Dialog open={receiveStockOpen} onOpenChange={setReceiveStockOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Receive Stock Delivery</DialogTitle>
            <DialogDescription>
              {tracksBatchExpiry
                ? "Record incoming stock with batch numbers and expiry tracking."
                : "Record incoming stock from a supplier."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRecordStockReceipt}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold py-2">
              <div className="sm:col-span-2">
                <label htmlFor="inv-recv-product" className="text-foreground">Target Product *</label>
                {(() => {
                  const targetId = receiveProductId || selectedProductId || (items[0]?.id ?? "");
                  const targetProd = items.find((it) => it.id === targetId);
                  return (
                    <Select
                      value={targetId}
                      onValueChange={(val) => {
                        if (val) {
                          setReceiveProductId(val);
                          setSelectedProductId(val);
                        }
                      }}
                    >
                      <SelectTrigger id="inv-recv-product" size="sm" className="mt-1">
                        <SelectValue placeholder="Select catalogue product">
                          {targetProd ? `${targetProd.name} (${targetProd.barcode || "No barcode"}) · On Hand: ${targetProd.onHand}` : undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {items.map((it) => (
                          <SelectItem key={it.id} value={it.id}>
                            {it.name} ({it.barcode || "No barcode"}) · On Hand: {it.onHand}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                })()}
              </div>

              <div>
                <label htmlFor="inv-recv-batch" className="text-foreground">
                  Batch Number <span className="text-xs font-normal text-muted-foreground">(optional)</span>
                </label>
                <Input
                  id="inv-recv-batch"
                  size="sm"
                  type="text"
                  placeholder="e.g. BAT-2026-001"
                  className="mt-1 font-mono uppercase"
                  value={receiveBatchNo}
                  onChange={(e) => setReceiveBatchNo(e.target.value)}
                />
              </div>

              {tracksBatchExpiry && (
                <div>
                  <label htmlFor="inv-recv-expiry" className="text-foreground">Expiry Date *</label>
                  <DatePicker
                    id="inv-recv-expiry"
                    mode="single"
                    size="sm"
                    presets={false}
                    minDate={todayISO}
                    className="mt-1 w-full"
                    placeholder="Pick an expiry date"
                    value={receiveExpiresOn || undefined}
                    onChange={(value) => setReceiveExpiresOn(typeof value === "string" ? value : "")}
                  />
                </div>
              )}

              <div>
                <label htmlFor="inv-recv-qty" className="text-foreground">Quantity Received *</label>
                <Input
                  id="inv-recv-qty"
                  size="sm"
                  type="number"
                  min="1"
                  required
                  placeholder="50"
                  className="mt-1 font-mono"
                  value={receiveQuantity}
                  onChange={(e) => setReceiveQuantity(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-recv-cost" className="text-foreground">Unit Cost Price{currency ? ` (${currency})` : ""}</label>
                <Input
                  id="inv-recv-cost"
                  size="sm"
                  type="number"
                  step={exponent === 0 ? "1" : `0.${"0".repeat(exponent - 1)}1`}
                  min="0"
                  placeholder="0.00"
                  className="mt-1 font-mono"
                  value={receiveCostPriceGhs}
                  onChange={(e) => setReceiveCostPriceGhs(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-recv-supplier" className="text-foreground">Supplier / Wholesaler</label>
                <Input
                  id="inv-recv-supplier"
                  size="sm"
                  type="text"
                  placeholder="e.g. Accra Wholesale Ltd"
                  className="mt-1"
                  value={receiveSupplier}
                  onChange={(e) => setReceiveSupplier(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="inv-recv-po" className="text-foreground">Invoice / PO Number</label>
                <Input
                  id="inv-recv-po"
                  size="sm"
                  type="text"
                  placeholder="INV-8812"
                  className="mt-1"
                  value={receiveInvoiceNo}
                  onChange={(e) => setReceiveInvoiceNo(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReceiveStockOpen(false)}
                disabled={isReceivingStock}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                size="sm"
                disabled={isReceivingStock}
              >
                {isReceivingStock ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin mr-1.5" aria-hidden="true" />
                    <span>Recording Receipt…</span>
                  </>
                ) : (
                  <span>Record Receipt</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ADJUST STOCK DIALOG */}
      <Dialog open={adjustStockOpen} onOpenChange={setAdjustStockOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Record Stock Adjustment</DialogTitle>
            <DialogDescription>
              Adjust on-hand inventory levels for breakages, damage, write-offs, or count reconciliation.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRecordAdjustment}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold py-2">
              <div className="sm:col-span-2">
                <label htmlFor="inv-adj-product" className="text-foreground">Target Product *</label>
                {(() => {
                  const targetId = adjustProductId || selectedProductId || (items[0]?.id ?? "");
                  const targetProd = items.find((it) => it.id === targetId);
                  return (
                    <Select
                      value={targetId}
                      onValueChange={(val) => {
                        if (val) {
                          setAdjustProductId(val);
                          setSelectedProductId(val);
                        }
                      }}
                    >
                      <SelectTrigger id="inv-adj-product" size="sm" className="mt-1">
                        <SelectValue placeholder="Select product">
                          {targetProd ? `${targetProd.name} (${targetProd.barcode || "No barcode"}) · On Hand: ${targetProd.onHand}` : undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {items.map((it) => (
                          <SelectItem key={it.id} value={it.id}>
                            {it.name} ({it.barcode || "No barcode"}) · On Hand: {it.onHand}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                })()}
              </div>

              <div>
                <label htmlFor="inv-adj-delta" className="text-foreground">
                  Stock Delta (+/- units) *
                </label>
                <Input
                  id="inv-adj-delta"
                  size="sm"
                  type="number"
                  required
                  placeholder="-5 or +10"
                  className="mt-1 font-mono"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                />
                <span className="text-[0.6875rem] font-normal text-stone dark:text-muted-foreground mt-0.5 block">
                  Use negative numbers for damaged/expired stock write-offs.
                </span>
              </div>

              <div>
                <label htmlFor="inv-adj-reason" className="text-foreground">Reason *</label>
                <Select
                  value={adjustReason}
                  onValueChange={(val) => {
                    if (val) setAdjustReason(val as TStockAdjustmentReason);
                  }}
                >
                  <SelectTrigger id="inv-adj-reason" size="sm" className="mt-1">
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="damage">Damaged or broken stock</SelectItem>
                    {tracksBatchExpiry && <SelectItem value="expiry">Expired batch disposal</SelectItem>}
                    <SelectItem value="count">Physical count reconciliation</SelectItem>
                    <SelectItem value="adjustment">Discrepancy / General adjustment</SelectItem>
                    <SelectItem value="receipt">Stock receipt / Restock</SelectItem>
                    <SelectItem value="return">Customer return</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="inv-adj-note" className="text-foreground">
                  Explanation Note *
                </label>
                <Input
                  id="inv-adj-note"
                  size="sm"
                  type="text"
                  required
                  placeholder="e.g. Dropped box during shelf rearrangement in aisle 2"
                  className="mt-1"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAdjustStockOpen(false)}
                disabled={isAdjustingStock}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                size="sm"
                disabled={isAdjustingStock}
              >
                {isAdjustingStock ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin mr-1.5" aria-hidden="true" />
                    <span>Recording Adjustment…</span>
                  </>
                ) : (
                  <span>Record Adjustment</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
