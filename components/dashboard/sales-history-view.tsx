"use client";

import {
  FileDown,
  PauseCircle,
  Play,
  Plus,
  Search,
  Send,
  ShoppingBag,
  LoaderCircle,
  WifiOff,
} from "lucide-react";
import { useId, useMemo, useState } from "react";

import { ROUTES } from "@/lib";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { type ColumnDef, DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { Panel } from "@/components/dashboard/panel";
import { RowActionsMenu } from "@/components/ui/row-actions-menu";
import { ReceiptSendPopover } from "@/components/dashboard/receipt-send-popover";
import type { TReceiptChannel } from "@/interface";
import { cn } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export type TSalesFilterMethod = "all" | "Cash" | "MoMo" | "Card" | "Voided";

export interface ISaleRecord {
  id: string;
  receiptNumber: string;
  time: string;
  cashier: string;
  itemsCount: number;
  method: "Cash" | "MoMo" | "Card" | "Voided";
  totalMinor: number;
  items?: { name: string; qty: number; priceMinor: number }[];
  offlineSession?: boolean;
}

export interface IHeldCartSummary {
  id: string;
  tillName: string;
  heldAt: string;
  itemsCount: number;
  totalMinor: number;
  note?: string;
}

export interface SalesHistoryViewProps {
  initialSales?: ISaleRecord[];
  heldCarts?: IHeldCartSummary[];
  isLoading?: boolean;
  onNewSale?: () => void;
  receiptChannels?: TReceiptChannel[];
  onSendReceipt?: (
    sale: ISaleRecord,
    channel: TReceiptChannel,
    recipient: string,
  ) => Promise<boolean>;
  isSendingReceipt?: boolean;
  onDownloadReceiptPdf?: (receiptNumber: string, orderId?: string) => void;
  isDownloadingReceiptPdf?: boolean;
  onResumeHeldCart?: (cartId: string) => void;

  // Server-side / controlled pagination & filters
  currentPage?: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  searchQuery?: string;
  onSearchChange?: (search: string) => void;
  methodFilter?: TSalesFilterMethod;
  onMethodFilterChange?: (method: TSalesFilterMethod) => void;
  offlineSessionOnly?: boolean;
  onOfflineSessionOnlyChange?: (only: boolean) => void;
}

const METHOD_FILTERS: { value: TSalesFilterMethod; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Cash", label: "Cash" },
  { value: "MoMo", label: "MoMo" },
  { value: "Card", label: "Card" },
  { value: "Voided", label: "Voided" },
];

export function SalesHistoryView({
  initialSales = [],
  heldCarts = [],
  isLoading = false,
  onNewSale,
  receiptChannels = [],
  onSendReceipt,
  isSendingReceipt = false,
  onDownloadReceiptPdf,
  isDownloadingReceiptPdf = false,
  onResumeHeldCart,
  currentPage,
  pageSize = 10,
  totalItems,
  onPageChange,
  onPageSizeChange,
  searchQuery: controlledSearch,
  onSearchChange,
  methodFilter: controlledMethod,
  onMethodFilterChange,
  offlineSessionOnly = false,
  onOfflineSessionOnlyChange,
}: SalesHistoryViewProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [internalSearchQuery, setInternalSearchQuery] = useState("");
  const [internalFilterMethod, setInternalFilterMethod] = useState<TSalesFilterMethod>("all");
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<ISaleRecord | null>(null);

  const searchInputId = useId();

  const isServerSide = currentPage !== undefined && onPageChange !== undefined;
  const searchQuery = controlledSearch !== undefined ? controlledSearch : internalSearchQuery;
  const filterMethod = controlledMethod !== undefined ? controlledMethod : internalFilterMethod;

  const handleSearchChange = (val: string) => {
    if (controlledSearch === undefined) {
      setInternalSearchQuery(val);
    }
    onSearchChange?.(val);
  };

  const handleFilterChange = (val: TSalesFilterMethod) => {
    if (controlledMethod === undefined) {
      setInternalFilterMethod(val);
    }
    onMethodFilterChange?.(val);
  };

  const filteredSales = useMemo(() => {
    if (isServerSide) {
      return initialSales;
    }
    return initialSales.filter((sale) => {
      const matchesMethod = filterMethod === "all" || sale.method === filterMethod;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        sale.receiptNumber.toLowerCase().includes(q) ||
        sale.cashier.toLowerCase().includes(q) ||
        sale.method.toLowerCase().includes(q);
      return matchesMethod && matchesSearch;
    });
  }, [initialSales, filterMethod, searchQuery, isServerSide]);

  const columns: ColumnDef<ISaleRecord>[] = useMemo(
    () => [
      {
        id: "receiptNumber",
        header: "Receipt",
        accessorKey: "receiptNumber",
        sortable: true,
        cell: ({ row }) => (
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-sm text-(--lp-ink)">{row.receiptNumber}</span>
            {row.offlineSession ? (
              <Badge variant="outline" title="The cashier signed in with their PIN while the till was offline">
                Offline sign-in
              </Badge>
            ) : null}
          </span>
        ),
      },
      {
        id: "time",
        header: "Time",
        accessorKey: "time",
        sortable: true,
        cell: ({ row }) => <span className="text-(--lp-muted) text-sm">{row.time}</span>,
      },
      {
        id: "cashier",
        header: "Cashier",
        accessorKey: "cashier",
        sortable: true,
        cell: ({ row }) => <span className="font-medium text-(--lp-ink)">{row.cashier}</span>,
      },
      {
        id: "itemsCount",
        header: "Items",
        accessorKey: "itemsCount",
        sortable: true,
        cell: ({ row }) => <span className="text-(--lp-muted) text-sm">{row.itemsCount}</span>,
      },
      {
        id: "method",
        header: "Method",
        accessorKey: "method",
        sortable: true,
        cell: ({ row }) => {
          const isVoided = row.method === "Voided";
          return (
            <Badge
              variant={
                row.method === "Cash"
                  ? "success"
                  : row.method === "MoMo"
                    ? "warning"
                    : row.method === "Card"
                      ? "outline"
                      : "destructive"
              }
              className={cn(isVoided && "line-through opacity-70")}
            >
              {row.method}
            </Badge>
          );
        },
      },
      {
        id: "totalMinor",
        header: "Total",
        accessorKey: "totalMinor",
        sortable: true,
        className: "text-right",
        headerClassName: "text-right",
        cell: ({ row }) => {
          const isVoided = row.method === "Voided";
          return (
            <div
              className={cn(
                "text-right font-semibold tracking-[-0.02em] font-semibold",
                isVoided ? "text-(--lp-muted) line-through" : "text-(--lp-ink)",
              )}
            >
              {formatPrice(row.totalMinor)}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        className: "text-right",
        headerClassName: "text-right",
        cell: ({ row: sale }) => (
          <div
            className="flex items-center justify-end gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <RowActionsMenu
              label={`receipt ${sale.receiptNumber}`}
              actions={[
                ...(onDownloadReceiptPdf
                  ? [
                      {
                        label: "Download PDF",
                        icon: <FileDown className="size-3.5" aria-hidden="true" />,
                        disabled: isDownloadingReceiptPdf,
                        onSelect: () => onDownloadReceiptPdf(sale.receiptNumber, sale.id),
                      },
                    ]
                  : []),
                ...(onSendReceipt && receiptChannels.length > 0
                  ? [
                      {
                        label: "Send receipt…",
                        icon: <Send className="size-3.5" aria-hidden="true" />,
                        onSelect: () => setSelectedReceipt(sale),
                      },
                    ]
                  : []),
              ]}
            />
            <div className="hidden items-center gap-1.5 sm:flex">
              {onDownloadReceiptPdf && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isDownloadingReceiptPdf}
                  aria-label={`Download receipt ${sale.receiptNumber}`}
                  onClick={() => onDownloadReceiptPdf(sale.receiptNumber, sale.id)}
                >
                  <FileDown className="size-3.5" aria-hidden="true" />
                  PDF
                </Button>
              )}
              {onSendReceipt && (
                <ReceiptSendPopover
                  channels={receiptChannels}
                  pending={isSendingReceipt}
                  onSend={(channel, recipient) => onSendReceipt(sale, channel, recipient)}
                />
              )}
            </div>
          </div>
        ),
      },
    ],
    [
      formatPrice,
      onDownloadReceiptPdf,
      isDownloadingReceiptPdf,
      onSendReceipt,
      receiptChannels,
      isSendingReceipt,
    ],
  );

  const isStoreEmpty = initialSales.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Sales"
        description="Every receipt issued across your tills and devices."
        actions={
          <ButtonLink
            href={ROUTES.POS}
            onClick={onNewSale}
            variant="accent"
            className="h-10 px-4 text-sm"
          >
            <Plus className="size-4" aria-hidden="true" />
            New sale
          </ButtonLink>
        }
      />

      {isStoreEmpty ? (
        <Panel>
          <EmptyState
            icon={<ShoppingBag />}
            title="No sales yet"
            description="Open a till and ring up your first sale, or record one you made earlier today."
            action={
              <ButtonLink href={ROUTES.POS} variant="accent" className="h-10 px-4 text-sm">
                Make a sale
              </ButtonLink>
            }
          />
        </Panel>
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-60 flex-1">
              <Input
                id={searchInputId}
                type="search"
                leftIcon={<Search className="size-4" />}
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search receipt number, customer or cashier"
                className="h-11 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface)"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div role="group" aria-label="Payment method" className="flex flex-wrap gap-1.5">
                {METHOD_FILTERS.map((filter) => {
                  const active = filterMethod === filter.value;
                  return (
                    <button
                      key={filter.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleFilterChange(filter.value)}
                      className={cn(
                        "h-10 cursor-pointer rounded-full px-4 text-sm font-medium outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
                        active
                          ? "bg-(--lp-ink) text-(--lp-bg)"
                          : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
                      )}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
              {onOfflineSessionOnlyChange ? (
                <Button
                  type="button"
                  variant={offlineSessionOnly ? "forest" : "outline"}
                  aria-pressed={offlineSessionOnly}
                  onClick={() => onOfflineSessionOnlyChange(!offlineSessionOnly)}
                >
                  <WifiOff className="size-4" aria-hidden="true" />
                  Offline sign-in
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                onClick={() => setHeldModalOpen(true)}
                className="h-10 gap-2 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) px-4 text-sm hover:bg-(--lp-raise)"
              >
                <PauseCircle className="size-4" aria-hidden="true" />
                Held carts
                {heldCarts.length > 0 && (
                  <span className="rounded-full bg-(--lp-ember) px-2 text-sm font-semibold text-(--lp-ember-ink)">
                    {heldCarts.length}
                  </span>
                )}
              </Button>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filteredSales}
            isLoading={isLoading}
            pageSize={pageSize}
            pageSizeOptions={[10, 25, 50]}
            currentPage={currentPage}
            totalItems={totalItems}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            onRowClick={(sale) => setSelectedReceipt(sale)}
            emptyTitle="No receipts found"
            emptyDescription="No receipts match your search or filter criteria."
            emptyIcon={<ShoppingBag aria-hidden="true" />}
            emptyAction={
              searchQuery || filterMethod !== "all" ? (
                <Button
                  type="button"
                  variant="dark"
                  onClick={() => {
                    handleSearchChange("");
                    handleFilterChange("all");
                  }}
                  className="h-10 px-4 text-sm"
                >
                  Reset filters
                </Button>
              ) : undefined
            }
          />
        </>
      )}

      <Dialog open={heldModalOpen} onOpenChange={setHeldModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Held carts ({heldCarts.length})</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {heldCarts.length === 0 ? (
              <p className="py-6 text-center text-[0.9375rem] text-(--lp-muted)">
                No held carts currently.
              </p>
            ) : (
              heldCarts.map((cart) => (
                <div
                  key={cart.id}
                  className="flex items-center justify-between gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">{cart.tillName}</p>
                    <p className="text-sm text-(--lp-muted)">
                      Held at {cart.heldAt} · {cart.itemsCount} items ·{" "}
                      <span className="font-semibold text-(--lp-ink)">
                        {formatPrice(cart.totalMinor)}
                      </span>
                    </p>
                    {cart.note && (
                      <p className="mt-1 text-sm text-(--lp-muted) italic">
                        &ldquo;{cart.note}&rdquo;
                      </p>
                    )}
                  </div>
                  <ButtonLink
                    href={ROUTES.POS}
                    onClick={() => onResumeHeldCart?.(cart.id)}
                    variant="dark"
                    className="h-10 shrink-0 gap-1.5 px-4 text-sm"
                  >
                    <Play className="size-3.5" aria-hidden="true" />
                    Resume
                  </ButtonLink>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={selectedReceipt !== null}
        onOpenChange={(open) => !open && setSelectedReceipt(null)}
      >
        <DialogContent className="max-w-lg">
          {selectedReceipt && (
            <>
              <DialogHeader>
                <DialogTitle>Receipt {selectedReceipt.receiptNumber}</DialogTitle>
                <DialogDescription>
                  {selectedReceipt.time} · {selectedReceipt.cashier} · {selectedReceipt.method}
                </DialogDescription>
              </DialogHeader>

              {selectedReceipt.items && (
                <ul className="flex flex-col gap-1 rounded-[1.25rem] bg-(--lp-surface) p-4 text-[0.9375rem]">
                  {selectedReceipt.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-4">
                      <span>
                        {item.qty} × {item.name}
                      </span>
                      <span className="tabular-nums">{formatPrice(item.priceMinor)}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-end justify-between">
                <span className="text-(--lp-muted)">Total</span>
                <span
                  className={cn(
                    "text-3xl font-semibold tracking-tight tabular-nums",
                    selectedReceipt.method === "Voided" && "text-(--lp-muted) line-through",
                  )}
                >
                  {formatPrice(selectedReceipt.totalMinor)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {onSendReceipt && (
                    <ReceiptSendPopover
                      channels={receiptChannels}
                      pending={isSendingReceipt}
                      onSend={(channel, recipient) =>
                        onSendReceipt(selectedReceipt, channel, recipient)
                      }
                    />
                  )}
                  {onDownloadReceiptPdf && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isDownloadingReceiptPdf}
                      onClick={() =>
                        onDownloadReceiptPdf(selectedReceipt.receiptNumber, selectedReceipt.id)
                      }
                      className="h-10 gap-2 px-4 text-sm"
                    >
                      <FileDown className="size-4" aria-hidden="true" />
                      {isDownloadingReceiptPdf ? "Downloading…" : "Download PDF"}
                    </Button>
                  )}
                </div>
                <Button
                  type="button"
                  variant="dark"
                  onClick={() => setSelectedReceipt(null)}
                  className="h-10 px-5 text-sm"
                >
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
