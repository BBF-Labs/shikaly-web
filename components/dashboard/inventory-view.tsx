"use client";

import {
  ChevronRight,
  Package,
  Pencil,
  Plus,
  Search,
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
  IReceiveBatchRequest,
  TGenerateIdentifier,
  TMembershipRole,
  TStockAdjustmentReason,
} from "@/interface";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "./page-header";
import { ProductCsvActions } from "./product-csv-actions";
import { ProductDetailSheet } from "./product-detail-sheet";
import { PillTabs } from "./pill-tabs";
import { StockSubnav } from "./stock-subnav";
import { Button, ButtonLink } from "@/components/ui/button";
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
import { GenerateIdentifierButton } from "./generate-identifier-button";
import { ProductImage } from "@/components/ui/product-image";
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
  formatDayISO,
  canAdjustStock,
  canManageProducts,
  canTransferStock,
  inventoryProductRoute,
  normalizeCategoryName,
  ROUTES,
} from "@/lib";
import { cn } from "@/lib/utils";
import { CategoryCombobox } from "./category-combobox";
import type { IEntityOption } from "./entity-combobox";
import { SupplierCombobox } from "./supplier-combobox";
import { VariantSelect, type IVariantOption } from "./variant-select";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export type TInventoryTab = "items" | "batches" | "count";

export interface IInventoryVariant {
  /** The variant's id: what stock, receipts and adjustments are keyed by. */
  id: string;
  productId: string;
  /** Product and variant, e.g. "iPhone XR, Red / 128GB". */
  name: string;
  /** The option values alone, e.g. "Red / 128GB"; empty for a product with no options. */
  label: string;
  sku: string;
  barcode: string;
  priceMinor: number;
  onHand: number;
  minThreshold: number;
}

export interface IInventoryItem {
  /** The product's id. */
  id: string;
  name: string;
  category?: string;
  imageUrl: string | null;
  variants: IInventoryVariant[];
  priceMinMinor: number;
  priceMaxMinor: number;
  /** Stock on hand across every variant. */
  onHand: number;
}

type TInventoryRow =
  | { kind: "product"; id: string; item: IInventoryItem }
  | { kind: "variant"; id: string; item: IInventoryItem; variant: IInventoryVariant };

const isLowStock = (variant: IInventoryVariant) => variant.onHand < variant.minThreshold;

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
  authorities?: IAuthority[];
  initialTab?: TInventoryTab;
  businessType?: string | null;
  categories?: (string | { id?: string; name: string; slug?: string })[];
  suppliers?: IEntityOption[];
  items?: IInventoryItem[];
  batches?: IBatchRecord[];
  isLoading?: boolean;
  onReceiveStock?: (data: IReceiveBatchRequest) => Promise<unknown> | void;
  onGenerateIdentifier?: TGenerateIdentifier;
  isReceivingStock?: boolean;
  onAdjustStockSubmit?: (data: IAdjustStockRequest) => Promise<unknown> | void;
  isAdjustingStock?: boolean;
  onAdjustStock?: () => void;
  onImportCsv?: (file: File) => void;
  onExportCsv?: () => void;
  isImportingCsv?: boolean;
  isExportingCsv?: boolean;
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
  authorities,
  initialTab = "items",
  businessType = "retail",
  categories: categoriesProp = DEFAULT_CATEGORIES,
  suppliers,
  items = DEFAULT_ITEMS,
  batches = DEFAULT_BATCHES,
  isLoading = false,
  onReceiveStock,
  onGenerateIdentifier,
  isReceivingStock = false,
  onAdjustStockSubmit,
  isAdjustingStock = false,
  onAdjustStock,
  onImportCsv,
  onExportCsv,
  isImportingCsv = false,
  isExportingCsv = false,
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
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const detailItem = (items ?? []).find((item) => item.id === detailProductId) ?? null;
  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const [internalCategoryFilter, setInternalCategoryFilter] = useState("all");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");

  const isServerSideItems = itemPage !== undefined && onItemPageChange !== undefined;
  const isServerSideBatches = batchPage !== undefined && onBatchPageChange !== undefined;

  const searchQuery = controlledSearch !== undefined ? controlledSearch : internalSearchQuery;
  const categoryFilter =
    controlledCategory !== undefined ? controlledCategory : internalCategoryFilter;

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
  const [receiveStockOpen, setReceiveStockOpen] = useState(false);
  const [adjustStockOpen, setAdjustStockOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());

  // Receive Stock form state
  const [receiveVariantId, setReceiveVariantId] = useState("");
  const [receiveBatchNo, setReceiveBatchNo] = useState("");
  const [receiveExpiresOn, setReceiveExpiresOn] = useState("");
  const [todayISO] = useState(() => formatDayISO(new Date()));
  const [receiveQuantity, setReceiveQuantity] = useState("");
  const [receiveCostPriceGhs, setReceiveCostPriceGhs] = useState("");
  const [receiveSupplier, setReceiveSupplier] = useState("");
  const [receiveSupplierId, setReceiveSupplierId] = useState<string | undefined>(undefined);
  const [receiveInvoiceNo, setReceiveInvoiceNo] = useState("");

  // Adjust Stock form state
  const [adjustVariantId, setAdjustVariantId] = useState("");
  const [adjustDelta, setAdjustDelta] = useState("");
  const [adjustReason, setAdjustReason] = useState<TStockAdjustmentReason>("damage");
  const [adjustNote, setAdjustNote] = useState("");

  // Stock count state
  const [countReason, setCountReason] = useState<TStockAdjustmentReason>("count");
  const [countNote, setCountNote] = useState("");
  const variantList = useMemo(() => items.flatMap((item) => item.variants), [items]);
  const variantOptions: IVariantOption[] = useMemo(
    () =>
      variantList.map((variant) => ({
        id: variant.id,
        name: variant.name,
        sku: variant.sku,
        barcode: variant.barcode,
        onHand: variant.onHand,
      })),
    [variantList],
  );
  const [countRows, setCountRows] = useState<IStockCountRow[]>(() =>
    variantList.map((variant) => ({
      id: variant.id,
      itemName: variant.name,
      systemCount: variant.onHand,
      counted: variant.onHand,
    })),
  );

  useEffect(() => {
    if (variantList.length === 0) {
      setCountRows((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    setCountRows((prev) => {
      if (
        prev.length === variantList.length &&
        prev.every((r, idx) => r.id === variantList[idx].id && r.systemCount === variantList[idx].onHand)
      ) {
        return prev;
      }
      return variantList.map((variant) => ({
        id: variant.id,
        itemName: variant.name,
        systemCount: variant.onHand,
        counted: variant.onHand,
      }));
    });
  }, [variantList]);

  const searchInputId = useId();

  // Role & permission evaluation
  const canReceiveStock = canAdjustStock(authorities) || canTransferStock(authorities);
  const isManager = canManageProducts(authorities);
  const isCashier = !isManager && !canReceiveStock;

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
        it.variants.some(
          (variant) =>
            variant.name.toLowerCase().includes(q) ||
            variant.barcode.toLowerCase().includes(q) ||
            variant.sku.toLowerCase().includes(q),
        ) ||
        itCategoryNormalized.toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === "all" ||
        itCategoryNormalized.toLowerCase() === categoryFilter.toLowerCase();

      const isLow = it.variants.some(isLowStock);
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

  const handleRecordStockReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = receiveVariantId || selectedVariantId || (variantList[0]?.id ?? "");
    if (!vid) {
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
    const supplierName = receiveSupplier.trim();
    const invoiceNo = receiveInvoiceNo.trim();
    const batchNo = receiveBatchNo.trim() || uuidv4();
    const payload: IReceiveBatchRequest = {
      branch_id: "",
      variant_id: vid,
      batch_no: batchNo,
      expires_on: tracksBatchExpiry ? receiveExpiresOn : null,
      quantity: qty,
      cost_price: costNum,
      note: invoiceNo ? `Invoice ${invoiceNo}` : undefined,
      supplier_id: receiveSupplierId ?? null,
      supplier_name: receiveSupplierId ? null : supplierName || null,
    };
    try {
      await onReceiveStock?.(payload);
      setReceiveStockOpen(false);
      setReceiveBatchNo("");
      setReceiveExpiresOn("");
      setReceiveQuantity("");
      setReceiveCostPriceGhs("");
      setReceiveSupplier("");
      setReceiveSupplierId(undefined);
      setReceiveInvoiceNo("");
    } catch {
      // Error handled by parent
    }
  };

  const handleRecordAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = adjustVariantId || selectedVariantId || (variantList[0]?.id ?? "");
    if (!vid) {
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
      variant_id: vid,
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

  const toggleExpanded = (itemId: string) =>
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });

  const itemRows: TInventoryRow[] = useMemo(
    () =>
      filteredItems.flatMap((item): TInventoryRow[] => [
        { kind: "product", id: item.id, item },
        ...(expandedIds.has(item.id) && item.variants.length > 1
          ? item.variants.map((variant): TInventoryRow => ({ kind: "variant", id: variant.id, item, variant }))
          : []),
      ]),
    [filteredItems, expandedIds],
  );

  const openReceive = (variantId: string) => {
    setDetailProductId(null);
    setSelectedVariantId(variantId);
    setReceiveVariantId(variantId);
    setReceiveStockOpen(true);
  };
  const openAdjust = (variantId: string) => {
    setDetailProductId(null);
    setSelectedVariantId(variantId);
    setAdjustVariantId(variantId);
    setAdjustStockOpen(true);
  };

  // DataTable column definitions for Items: a product row, then its variants when expanded.
  const itemColumns: ColumnDef<TInventoryRow>[] = useMemo(
    () => [
      {
        id: "name",
        header: "Product",
        cell: ({ row }) => {
          if (row.kind === "variant") {
            return (
              <div className="flex min-w-0 items-center gap-3 pl-12">
                
                <div className="min-w-0">
                  <p className="font-medium text-(--lp-ink) [overflow-wrap:anywhere]">{row.variant.label || row.variant.name}</p>
                </div>
              </div>
            );
          }
          const { item } = row;
          const many = item.variants.length > 1;
          const expanded = expandedIds.has(item.id);
          return (
            <div className="flex min-w-0 items-center gap-3">
              <ProductImage src={item.imageUrl} className="size-11 rounded-[0.75rem]" sizes="44px" />
              <div className="min-w-0">
                <p className="font-medium text-(--lp-ink) [overflow-wrap:anywhere]">{item.name}</p>
                <p className="text-sm text-(--lp-muted)">
                  {item.category ?? "General"}
                  {many ? ` · ${item.variants.length} variants` : ""}
                </p>
              </div>
              {many && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-expanded={expanded}
                  aria-label={`${expanded ? "Hide" : "Show"} variants of ${item.name}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleExpanded(item.id);
                  }}
                  className="ml-auto size-11"
                >
                  <ChevronRight className={cn("size-4 transition-transform", expanded && "rotate-90")} aria-hidden="true" />
                </Button>
              )}
            </div>
          );
        },
      },
      {
        id: "barcode",
        header: "SKU",
        cell: ({ row }) => {
          if (row.kind === "product" && row.item.variants.length > 1) {
            return <span className="text-sm text-(--lp-muted)">Per variant</span>;
          }
          const variant = row.kind === "variant" ? row.variant : row.item.variants[0];
          const code = variant?.barcode || variant?.sku || "";
          const isInternal = code.startsWith("2000");
          return (
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-(--lp-ink)">{code}</span>
              {isInternal && (
                <Badge variant="outline" className="text-[0.625rem]">
                  Internal
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: "price",
        header: "Price",
        cell: ({ row }) => {
          const min = row.kind === "variant" ? row.variant.priceMinor : row.item.priceMinMinor;
          const max = row.kind === "variant" ? row.variant.priceMinor : row.item.priceMaxMinor;
          return (
            <span className="font-mono text-sm font-medium whitespace-nowrap text-(--lp-ink)">
              {min === max ? formatPrice(min) : `${formatPrice(min)} - ${formatPrice(max)}`}
            </span>
          );
        },
      },
      {
        id: "onHand",
        header: "On hand",
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-(--lp-ink)">
            {row.kind === "variant" ? row.variant.onHand : row.item.onHand}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const variants = row.kind === "variant" ? [row.variant] : row.item.variants;
          const total = row.kind === "variant" ? row.variant.onHand : row.item.onHand;
          const lowCount = variants.filter(isLowStock).length;
          if (total <= 0) return <Badge variant="destructive">Out of Stock</Badge>;
          if (lowCount === 0) return <Badge variant="success">In Stock</Badge>;
          return (
            <Badge variant="destructive">
              {variants.length > 1 ? `${lowCount} of ${variants.length} low` : "Low Stock"}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const target = row.kind === "variant" ? row.variant : row.item.variants.length === 1 ? row.item.variants[0] : null;
          return (
            <div className="flex items-center justify-end gap-1.5" onClick={(event) => event.stopPropagation()}>
              {target && canReceiveStock && (
                <Button type="button" variant="outline" size="sm" onClick={() => openReceive(target.id)} className="px-3" title="Receive new delivery batch for this item">
                  Receive
                </Button>
              )}
              {target && isManager && (
                <Button type="button" variant="outline" size="sm" onClick={() => openAdjust(target.id)} className="px-3" title="Adjust on-hand stock count or report damage">
                  Adjust
                </Button>
              )}
              {row.kind === "product" && isManager && (
                <ButtonLink href={inventoryProductRoute(row.item.id)} variant="outline" size="icon-sm" aria-label={`Edit ${row.item.name}`} title="Edit product">
                  <Pencil className="size-4" aria-hidden="true" />
                </ButtonLink>
              )}
            </div>
          );
        },
      },
    ],
    [canReceiveStock, isManager, expandedIds, formatPrice],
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
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[1.25rem] bg-(--lp-mint) text-(--lp-ink)">
              <Package className="size-4" aria-hidden="true" />
            </div>
            <p className="font-medium text-(--lp-ink)">{row.itemName}</p>
          </div>
        ),
      },
      {
        id: "batchNumber",
        header: "Batch No",
        accessorKey: "batchNumber",
        cell: ({ row }) => (
          <span className="font-mono text-sm text-(--lp-ink)">{row.batchNumber}</span>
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
              "font-mono text-sm font-semibold",
              row.status === "expired" && "text-destructive",
              row.status === "expiring_soon" && "text-(--lp-ember-ink) ",
              row.status === "sell_first" && "text-(--lp-ink)",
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
          <span className="font-mono font-semibold text-(--lp-ink)">{row.quantity}</span>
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
      <PageHeader
        title="Inventory"
        description={
          tracksBatchExpiry
            ? "Stock on hand, reorder thresholds and batch expiry."
            : "Stock on hand and reorder thresholds."
        }
        actions={
          <>
            {canReceiveStock && (
              <Button
                type="button"
                variant="outline"
                className="h-10 px-4 text-sm"
                onClick={() => {
                  setReceiveVariantId("");
                  setSelectedVariantId("");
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
                className="h-10 px-4 text-sm"
                onClick={() => {
                  setAdjustVariantId("");
                  setSelectedVariantId("");
                  setAdjustStockOpen(true);
                  onAdjustStock?.();
                }}
              >
                <Sliders className="size-4" aria-hidden="true" />
                <span>Adjust Stock</span>
              </Button>
            )}

            {isManager && onImportCsv && onExportCsv && (
              <ProductCsvActions
                onImport={onImportCsv}
                onExport={onExportCsv}
                isImporting={isImportingCsv}
                isExporting={isExportingCsv}
              />
            )}

            {isManager && (
              <ButtonLink href={ROUTES.INVENTORY_PRODUCT_NEW} variant="dark" className="h-10 px-4 text-sm">
                <Plus className="size-4" aria-hidden="true" />
                <span>Add Product</span>
              </ButtonLink>
            )}
          </>
        }
      />

      <StockSubnav active="catalogue" />

      {/* Role notice for Cashiers */}
      {isCashier && (
        <div className="rounded-[1.25rem] bg-(--lp-surface) p-4 text-[0.9375rem] text-(--lp-muted)">
          View only mode. Stock clerks can receive deliveries and print labels; manual adjustments
          and transfers require manager authority.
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
            leftIcon={<Search className="size-4 text-(--lp-muted)" aria-hidden="true" />}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="h-11 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface)"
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
          <PillTabs
            label="Inventory view"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: "items", label: "Items" },
              ...(tracksBatchExpiry
                ? [{ value: "batches" as const, label: "Batches & expiry" }]
                : []),
              { value: "count", label: "Stock count" },
            ]}
          />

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

              <Select
                value={stockStatusFilter}
                onValueChange={(val) => setStockStatusFilter(val ?? "all")}
              >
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
        </div>
      </div>

      <ProductDetailSheet
        item={detailItem}
        onClose={() => setDetailProductId(null)}
        formatPrice={formatPrice}
        editHref={detailItem && isManager ? inventoryProductRoute(detailItem.id) : null}
        onReceive={canReceiveStock ? openReceive : undefined}
        onAdjust={isManager ? openAdjust : undefined}
      />

      {/* 3. TAB 1: ITEMS (Reusable DataTable with Server/Client Pagination) */}
      {activeTab === "items" && (
        <DataTable
          columns={itemColumns}
          data={itemRows}
          rowClassName={(row) => (row.kind === "variant" ? "bg-(--lp-bg)/60" : "")}
          onRowClick={(row) => setDetailProductId(row.item.id)}
          isLoading={isLoading}
          pageSize={itemPageSize}
          pageSizeOptions={[10, 25, 50]}
          currentPage={itemPage}
          totalItems={itemTotal}
          onPageChange={onItemPageChange}
          onPageSizeChange={onItemPageSizeChange}
          emptyTitle="No inventory items found"
          emptyDescription="There are no items matching your search query or category filters."
          emptyIcon={<Package aria-hidden="true" />}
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
          emptyIcon={<Package aria-hidden="true" />}
        />
      )}

      {/* TAB 3: STOCK COUNT (Blind Physical Verification) */}
      {activeTab === "count" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold tracking-[-0.02em] text-lg font-semibold text-(--lp-ink)">
                Blind Stock Verification
              </h2>
              <p className="text-sm text-(--lp-muted)">
                Enter counted on-hand units. Variances are automatically calculated and recorded for
                inventory audit review.
              </p>
            </div>
            {isManager && (
              <Button type="button" variant="dark" size="sm" onClick={handleApplyCount}>
                Submit Stock Count
              </Button>
            )}
          </div>

          {isManager && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-[1.25rem] border-0 bg-(--lp-surface)">
              <div>
                <label htmlFor="count-reason" className="text-sm font-semibold text-foreground">
                  Adjustment Reason *
                </label>
                <Select
                  value={countReason}
                  onValueChange={(val) => {
                    if (val) setCountReason(val as TStockAdjustmentReason);
                  }}
                >
                  <SelectTrigger id="count-reason" size="sm" className="mt-1 bg-(--lp-surface)">
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="count">Physical count reconciliation</SelectItem>
                    <SelectItem value="adjustment">Discrepancy / General adjustment</SelectItem>
                    <SelectItem value="damage">Damaged or broken stock</SelectItem>
                    {tracksBatchExpiry && (
                      <SelectItem value="expiry">Expired batch disposal</SelectItem>
                    )}
                    <SelectItem value="receipt">Stock receipt / Restock</SelectItem>
                    <SelectItem value="return">Customer return</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="count-note" className="text-sm font-semibold text-foreground">
                  Audit Note{" "}
                  {["damage", "expiry", "adjustment"].includes(countReason) ? "*" : "(optional)"}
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
                  className="mt-1 bg-(--lp-surface)"
                />
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-[1.25rem] border-0 bg-(--lp-surface)">
            <Table>
              <TableHeader className="bg-(--lp-surface)">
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
                    <TableCell colSpan={5} className="py-12 text-center text-(--lp-muted)">
                      No stock items found for count reconciliation.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCountRows.map((row) => {
                    const variance = row.counted - row.systemCount;
                    return (
                      <TableRow key={row.id} className="transition-colors hover:bg-(--lp-surface)">
                        <TableCell className="font-medium text-(--lp-ink)">
                          {row.itemName}
                        </TableCell>
                        <TableCell className="font-mono text-(--lp-ink)">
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
                            variance > 0 && "text-(--lp-ink)",
                            variance < 0 && "text-destructive",
                            variance === 0 && "text-(--lp-muted)",
                          )}
                        >
                          {variance > 0 ? `+${variance}` : variance}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              variance === 0 ? "success" : variance > 0 ? "default" : "destructive"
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm font-semibold">
              <div className="sm:col-span-2">
                <label htmlFor="inv-recv-product" className="text-foreground">
                  Product or variant *
                </label>
                <VariantSelect
                  id="inv-recv-product"
                  className="mt-1"
                  options={variantOptions}
                  value={receiveVariantId || selectedVariantId || (variantList[0]?.id ?? "")}
                  onChange={(val) => {
                    setReceiveVariantId(val);
                    setSelectedVariantId(val);
                  }}
                  placeholder="Select a product or variant"
                />
              </div>

              <div>
                <label htmlFor="inv-recv-batch" className="text-foreground">
                  Batch Number{" "}
                  <span className="text-sm font-normal text-(--lp-muted)">(optional)</span>
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <Input
                    id="inv-recv-batch"
                    size="sm"
                    type="text"
                    placeholder="e.g. BAT-2026-001"
                    className="font-mono"
                    value={receiveBatchNo}
                    onChange={(e) => setReceiveBatchNo(e.target.value)}
                  />
                  {onGenerateIdentifier ? (
                    <GenerateIdentifierButton
                      label="batch number"
                      onGenerate={() => onGenerateIdentifier("batch")}
                      onGenerated={setReceiveBatchNo}
                    />
                  ) : null}
                </div>
              </div>

              {tracksBatchExpiry && (
                <div>
                  <label htmlFor="inv-recv-expiry" className="text-foreground">
                    Expiry Date *
                  </label>
                  <DatePicker
                    id="inv-recv-expiry"
                    mode="single"
                    size="sm"
                    presets={false}
                    minDate={todayISO}
                    className="mt-1 w-full"
                    placeholder="Pick an expiry date"
                    value={receiveExpiresOn || undefined}
                    onChange={(value) =>
                      setReceiveExpiresOn(typeof value === "string" ? value : "")
                    }
                  />
                </div>
              )}

              <div>
                <label htmlFor="inv-recv-qty" className="text-foreground">
                  Quantity Received *
                </label>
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
                <label htmlFor="inv-recv-cost" className="text-foreground">
                  Unit Cost Price{currency ? ` (${currency})` : ""}
                </label>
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
                <label htmlFor="inv-recv-supplier" className="text-foreground">
                  Supplier / Wholesaler
                </label>
                <SupplierCombobox
                  id="inv-recv-supplier"
                  className="mt-1"
                  placeholder="e.g. Accra Wholesale Ltd"
                  value={receiveSupplier}
                  suppliers={suppliers}
                  onChange={(name, id) => {
                    setReceiveSupplier(name);
                    setReceiveSupplierId(id);
                  }}
                />
              </div>

              <div>
                <label htmlFor="inv-recv-po" className="text-foreground">
                  Invoice / PO Number
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <Input
                    id="inv-recv-po"
                    size="sm"
                    type="text"
                    placeholder="INV-8812"
                    value={receiveInvoiceNo}
                    onChange={(e) => setReceiveInvoiceNo(e.target.value)}
                  />
                  {onGenerateIdentifier ? (
                    <GenerateIdentifierButton
                      label="purchase order number"
                      onGenerate={() => onGenerateIdentifier("purchase_order")}
                      onGenerated={setReceiveInvoiceNo}
                    />
                  ) : null}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReceiveStockOpen(false)}
                disabled={isReceivingStock}
              >
                Cancel
              </Button>
              <Button type="submit" variant="dark" size="sm" disabled={isReceivingStock}>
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
              Adjust on-hand inventory levels for breakages, damage, write-offs, or count
              reconciliation.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRecordAdjustment}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm font-semibold">
              <div className="sm:col-span-2">
                <label htmlFor="inv-adj-product" className="text-foreground">
                  Product or variant *
                </label>
                <VariantSelect
                  id="inv-adj-product"
                  className="mt-1"
                  options={variantOptions}
                  value={adjustVariantId || selectedVariantId || (variantList[0]?.id ?? "")}
                  onChange={(val) => {
                    setAdjustVariantId(val);
                    setSelectedVariantId(val);
                  }}
                  placeholder="Select a product or variant"
                />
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
                <span className="text-[0.6875rem] font-normal text-(--lp-muted) mt-0.5 block">
                  Use negative numbers for damaged/expired stock write-offs.
                </span>
              </div>

              <div>
                <label htmlFor="inv-adj-reason" className="text-foreground">
                  Reason *
                </label>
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
                    {tracksBatchExpiry && (
                      <SelectItem value="expiry">Expired batch disposal</SelectItem>
                    )}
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAdjustStockOpen(false)}
                disabled={isAdjustingStock}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" size="sm" disabled={isAdjustingStock}>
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
