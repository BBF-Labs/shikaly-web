"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  FileSpreadsheet,
  FileText,
  Filter,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Share2,
  Trash2,
  Truck,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import type {
  IDocument,
  IDocumentSnapshot,
  IDocumentSummary,
  IGenerateDocumentRequest,
  ISendDocumentRequest,
  TDocumentKind,
  TMembershipRole,
} from "@/interface";
import { downloadReceiptBlob, formatMoney, majorToMinor } from "@/lib";
import { useBusinessCurrency } from "@/hooks/use-business-currency";


export interface DocumentsViewProps {
  role?: TMembershipRole;
  documents?: IDocument[];
  summary?: IDocumentSummary;
  isLoading?: boolean;
  onDownloadPdf?: (documentId: string, formattedNumber: string) => Promise<unknown>;
  onSendDocument?: (documentId: string, channel: "email" | "sms" | "whatsapp", recipient: string) => Promise<unknown>;
  onGenerateDocument?: (data: IGenerateDocumentRequest) => Promise<unknown>;
  isDownloadingPdf?: boolean;
}

interface NewDocumentLine {
  name: string;
  quantity: number;
  unit_price_major: string;
}

function formatDocumentKind(kind: string): string {
  switch (kind) {
    case "invoice":
      return "Tax Invoice";
    case "receipt":
      return "Official Receipt";
    case "waybill":
      return "Supplier Waybill";
    case "credit_note":
      return "Credit Note";
    case "refund_receipt":
      return "Refund Receipt";
    default:
      return kind
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
  }
}

export function DocumentsView({
  role = "owner",
  documents = [],
  summary,
  isLoading = false,
  onDownloadPdf,
  onSendDocument,
  onGenerateDocument,
  isDownloadingPdf = false,
}: DocumentsViewProps) {
  const { currency, exponent, format: formatPrice } = useBusinessCurrency();
  const isOwnerLike = role === "owner" || role === "business_administrator" || role === "manager";

  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("all");

  // Send Modal State
  const [sendingDocument, setSendingDocument] = useState<IDocument | null>(null);
  const [sendChannel, setSendChannel] = useState<"sms" | "whatsapp" | "email">("sms");
  const [sendRecipient, setSendRecipient] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Generate Document Modal State
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [genKind, setGenKind] = useState<TDocumentKind>("invoice");
  const [genCustomerName, setGenCustomerName] = useState("");
  const [genCustomerPhone, setGenCustomerPhone] = useState("");
  const [genOrderNumber, setGenOrderNumber] = useState("");
  const [genLines, setGenLines] = useState<NewDocumentLine[]>([
    { name: "", quantity: 1, unit_price_major: "" },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);

  const searchInputId = useId();
  const sendRecipientId = useId();
  const customerNameId = useId();
  const customerPhoneId = useId();
  const orderNumberId = useId();

  // Metrics: offloaded strictly to backend aggregate summary
  const totalCount = summary?.total_count ?? (summary ? summary.invoice_count + summary.receipt_count + summary.other_count : documents.length);
  const invoiceCount = summary?.invoice_count ?? 0;
  const receiptCount = summary?.receipt_count ?? 0;
  const otherCount = summary?.other_count ?? 0;
  const totalInvoicedMinor = summary?.total_invoiced_minor ?? 0;
  const totalReceiptsMinor = summary?.total_receipts_minor ?? 0;

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (kindFilter !== "all" && doc.kind !== kindFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesNumber = doc.formatted_number.toLowerCase().includes(q);
        const snap = doc.snapshot as IDocumentSnapshot | undefined;
        const matchesCustomer = snap?.customer_name?.toLowerCase().includes(q);
        const matchesOrder = snap?.order_number?.toLowerCase().includes(q);
        const matchesId = doc.id.toLowerCase().includes(q);
        return Boolean(matchesNumber || matchesCustomer || matchesOrder || matchesId);
      }
      return true;
    });
  }, [documents, kindFilter, searchQuery]);

  const calculatedGenTotalMinor = useMemo(() => {
    return genLines.reduce((sum, l) => {
      const price = parseFloat(l.unit_price_major || "0");
      if (Number.isNaN(price) || price <= 0) return sum;
      return sum + majorToMinor(price, exponent) * (l.quantity || 1);
    }, 0);
  }, [genLines, exponent]);

  const handleAddLine = () => {
    setGenLines((prev) => [...prev, { name: "", quantity: 1, unit_price_major: "" }]);
  };

  const handleRemoveLine = (idx: number) => {
    if (genLines.length <= 1) return;
    setGenLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleLineChange = (
    idx: number,
    field: "name" | "quantity" | "unit_price_major",
    val: string | number
  ) => {
    setGenLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, [field]: val } : l))
    );
  };

  const handleOpenSend = (doc: IDocument) => {
    const snap = doc.snapshot as IDocumentSnapshot | undefined;
    setSendingDocument(doc);
    setSendChannel("sms");
    setSendRecipient(snap?.customer_phone || "");
  };

  const handleConfirmSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sendingDocument || !onSendDocument) return;
    if (!sendRecipient.trim()) {
      toast.error("Please provide a recipient email or phone number.");
      return;
    }

    setIsSending(true);
    try {
      await onSendDocument(sendingDocument.id, sendChannel, sendRecipient.trim());
      toast.success(
        `Document ${sendingDocument.formatted_number} dispatched via ${sendChannel.toUpperCase()}.`
      );
      setSendingDocument(null);
    } catch {
      // Toast handled by error interceptor
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirmGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const validLines = genLines.filter((l) => l.name.trim() && parseFloat(l.unit_price_major) > 0);
    if (validLines.length === 0) {
      toast.error("Please add at least one line item with a price greater than 0.");
      return;
    }
    if (!onGenerateDocument) return;

    setIsGenerating(true);
    try {
      const snapshot: Record<string, unknown> = {
        customer_name: genCustomerName.trim() || undefined,
        customer_phone: genCustomerPhone.trim() || undefined,
        order_number: genOrderNumber.trim() || undefined,
        items: validLines.map((l) => ({
          name: l.name.trim(),
          quantity: l.quantity,
          unit_price_minor: majorToMinor(parseFloat(l.unit_price_major), exponent),
          total_minor: majorToMinor(parseFloat(l.unit_price_major), exponent) * l.quantity,
        })),
        total_minor: calculatedGenTotalMinor,
        currency: currency ?? undefined,
      };

      await onGenerateDocument({
        kind: genKind,
        snapshot: snapshot,
      });
      toast.success(`${formatDocumentKind(genKind)} issued successfully.`);
      setIsGenerateOpen(false);
      setGenCustomerName("");
      setGenCustomerPhone("");
      setGenOrderNumber("");
      setGenLines([{ name: "", quantity: 1, unit_price_major: "" }]);
    } catch {
      // Toast handled by error interceptor
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-forest dark:text-mint">
            Statutory Documents & Invoicing
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
            Official Documents Register
          </h1>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
            Official tax invoices, waybills, receipts, and customer document dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwnerLike && (
            <Button
              variant="forest"
              size="sm"
              onClick={() => setIsGenerateOpen(true)}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Issue Document</span>
            </Button>
          )}
        </div>
      </div>

      {/* 2. Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card variant="interactive" className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Total Documents
              </span>
              <div className="flex size-7 items-center justify-center rounded-lg bg-forest/10 text-forest dark:bg-mint/10 dark:text-mint">
                <FileText className="size-4" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
                {totalCount}
              </span>
              <span className="text-xs text-stone dark:text-muted-foreground">Records</span>
            </div>
          </div>
        </Card>

        <Card variant="interactive" className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Tax Invoices
              </span>
              {totalInvoicedMinor > 0 ? (
                <span className="font-mono text-xs font-bold text-forest dark:text-mint">
                  {formatPrice(totalInvoicedMinor)}
                </span>
              ) : (
                <div className="flex size-7 items-center justify-center rounded-lg bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
                  <FileSpreadsheet className="size-4" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
                {invoiceCount}
              </span>
              <span className="text-xs text-stone dark:text-muted-foreground">Issued</span>
            </div>
          </div>
        </Card>

        <Card variant="interactive" className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Receipts & Waybills
              </span>
              {totalReceiptsMinor > 0 ? (
                <span className="font-mono text-xs font-bold text-charcoal dark:text-foreground">
                  {formatPrice(totalReceiptsMinor)}
                </span>
              ) : (
                <div className="flex size-7 items-center justify-center rounded-lg bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground">
                  <Receipt className="size-4" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black tracking-tight text-charcoal sm:text-3xl dark:text-foreground">
                {receiptCount + otherCount}
              </span>
              <span className="text-xs text-stone dark:text-muted-foreground">Issued</span>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-60 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone dark:text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by document number (e.g. INV-000001, REC), customer, or order..."
            className="pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <Select value={kindFilter} onValueChange={(val) => setKindFilter(val ?? "all")}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="All Document Kinds" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Document Kinds</SelectItem>
              <SelectItem value="invoice">Tax Invoices (INV)</SelectItem>
              <SelectItem value="receipt">Official Receipts (REC)</SelectItem>
              <SelectItem value="waybill">Waybills (WAY)</SelectItem>
              <SelectItem value="credit_note">Credit Notes (CRN)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 4. Table */}
      <Card className="overflow-hidden p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border bg-stone/5 text-xs font-bold uppercase tracking-wider text-stone dark:bg-muted/30 dark:text-muted-foreground">
              <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Document #</TableHead>
              <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Kind</TableHead>
              <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Customer / Details</TableHead>
              <TableHead className="py-3 px-4 text-right font-bold text-stone dark:text-muted-foreground">Total Amount</TableHead>
              <TableHead className="py-3 px-4 font-bold text-stone dark:text-muted-foreground">Issued At</TableHead>
              <TableHead className="py-3 px-4 text-center font-bold text-stone dark:text-muted-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-stone dark:text-muted-foreground">
                  <RefreshCw className="size-6 animate-spin mx-auto mb-2 text-forest" />
                  <span>Loading official documents...</span>
                </TableCell>
              </TableRow>
            ) : filteredDocuments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-stone dark:text-muted-foreground">
                  <FileText className="size-8 mx-auto mb-2 text-stone/50" />
                  <p className="font-semibold text-charcoal dark:text-foreground">No documents found</p>
                  <p className="text-xs mt-1">Issue a formal invoice or complete a POS order to generate documents.</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredDocuments.map((doc) => {
                const snap = doc.snapshot as IDocumentSnapshot | undefined;
                const totalMinor = snap?.total_minor ?? 0;
                const customerName = snap?.customer_name || snap?.order_number || "Direct Customer";
                const createdTime = doc.created_at
                  ? new Date(doc.created_at).toLocaleDateString()
                  : "—";

                const badgeVariant =
                  doc.kind === "invoice"
                    ? "forest"
                    : doc.kind === "receipt"
                      ? "info"
                      : doc.kind === "waybill"
                        ? "warning"
                        : "violet";

                return (
                  <TableRow key={doc.id}>
                    <TableCell className="py-3.5 px-4 font-mono font-bold text-charcoal dark:text-foreground">
                      <span className="rounded border border-border bg-stone/10 px-2 py-0.5 dark:bg-muted">
                        {doc.formatted_number || `#DOC-${doc.number}`}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5 px-4">
                      <Badge variant={badgeVariant} className="text-xs font-bold">
                        {formatDocumentKind(doc.kind)}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-charcoal font-medium dark:text-foreground">
                      {customerName}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-right font-mono font-bold text-charcoal dark:text-foreground">
                      {totalMinor > 0 ? formatMoney(totalMinor, snap?.currency ?? currency) : "—"}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-xs text-stone dark:text-muted-foreground">
                      {createdTime}
                    </TableCell>
                    <TableCell className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {onDownloadPdf && (
                          <Button
                            variant="outline"
                            size="xs"
                            disabled={isDownloadingPdf}
                            onClick={() => onDownloadPdf(doc.id, doc.formatted_number)}
                            aria-label={`Download PDF ${doc.formatted_number}`}
                          >
                            <Download className="size-3.5 mr-1" aria-hidden="true" />
                            <span>PDF</span>
                          </Button>
                        )}

                        {onSendDocument && (
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => handleOpenSend(doc)}
                            aria-label={`Send ${doc.formatted_number}`}
                          >
                            <Share2 className="size-3.5 mr-1" aria-hidden="true" />
                            <span>Send</span>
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
      </Card>

      {/* DIALOG 1: SEND DOCUMENT */}
      <Dialog open={!!sendingDocument} onOpenChange={(open) => !open && setSendingDocument(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <Share2 className="size-5 text-forest" />
              <span>Send {sendingDocument?.formatted_number}</span>
            </DialogTitle>
            <DialogDescription>
              Dispatch this statutory document directly to the client via SMS, WhatsApp, or Email.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmSend} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-charcoal dark:text-foreground">
                Delivery Channel *
              </label>
              <Select
                value={sendChannel}
                onValueChange={(val) => setSendChannel(val as "sms" | "whatsapp" | "email")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sms">SMS Text Message</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp Message</SelectItem>
                  <SelectItem value="email">Email with PDF Attachment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={sendRecipientId} className="text-xs font-bold text-charcoal dark:text-foreground">
                {sendChannel === "email" ? "Recipient Email Address *" : "Recipient Phone Number *"}
              </label>
              <Input
                id={sendRecipientId}
                required
                value={sendRecipient}
                onChange={(e) => setSendRecipient(e.target.value)}
                placeholder={sendChannel === "email" ? "billing@client.com" : "0244123456"}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSendingDocument(null)}
                disabled={isSending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                disabled={isSending}
              >
                {isSending ? "Sending..." : "Dispatch Document"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 2: ISSUE FORMAL INVOICE / WAYBILL */}
      <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              Issue Official Document
            </DialogTitle>
            <DialogDescription>
              Create an official invoice, receipt, or waybill for a customer order.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmGenerate} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-charcoal dark:text-foreground">
                  Document Kind *
                </label>
                <Select value={genKind} onValueChange={(val) => setGenKind(val as TDocumentKind)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="invoice">Tax Invoice (INV)</SelectItem>
                    <SelectItem value="receipt">Official Receipt (REC)</SelectItem>
                    <SelectItem value="waybill">Supplier Waybill (WAY)</SelectItem>
                    <SelectItem value="credit_note">Credit Note (CRN)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor={orderNumberId} className="text-xs font-bold text-charcoal dark:text-foreground">
                  Order / PO Reference
                </label>
                <Input
                  id={orderNumberId}
                  value={genOrderNumber}
                  onChange={(e) => setGenOrderNumber(e.target.value)}
                  placeholder="e.g. PO-8491, ORD-1002"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor={customerNameId} className="text-xs font-bold text-charcoal dark:text-foreground">
                  Customer / Entity Name *
                </label>
                <Input
                  id={customerNameId}
                  required
                  value={genCustomerName}
                  onChange={(e) => setGenCustomerName(e.target.value)}
                  placeholder="e.g. Accra City Hotel"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={customerPhoneId} className="text-xs font-bold text-charcoal dark:text-foreground">
                  Contact Phone / Email
                </label>
                <Input
                  id={customerPhoneId}
                  value={genCustomerPhone}
                  onChange={(e) => setGenCustomerPhone(e.target.value)}
                  placeholder="0244123456 or info@hotel.com"
                />
              </div>
            </div>

            {/* Line items */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                  Document Line Items
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={handleAddLine}
                >
                  <Plus className="size-3 mr-1" aria-hidden="true" />
                  <span>Add Line</span>
                </Button>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {genLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-stone/5 p-3 sm:flex-row sm:items-center dark:bg-muted/20"
                  >
                    <div className="flex-1">
                      <Input
                        required
                        placeholder="Item name / description"
                        value={line.name}
                        onChange={(e) => handleLineChange(idx, "name", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="w-20">
                      <Input
                        type="number"
                        min="1"
                        required
                        value={line.quantity}
                        onChange={(e) => handleLineChange(idx, "quantity", parseInt(e.target.value, 10) || 1)}
                        className="text-xs font-mono text-center"
                      />
                    </div>
                    <div className="w-28">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder={formatPrice(0)}
                        value={line.unit_price_major}
                        onChange={(e) => handleLineChange(idx, "unit_price_major", e.target.value)}
                        className="text-xs font-mono text-right"
                      />
                    </div>
                    {genLines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => handleRemoveLine(idx)}
                        className="text-stone hover:text-destructive shrink-0"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border bg-stone/5 p-3 text-sm font-bold dark:bg-muted/30">
              <span>Total Amount:</span>
              <span className="font-mono text-base text-forest dark:text-mint">
                {formatPrice(calculatedGenTotalMinor)}
              </span>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsGenerateOpen(false)}
                disabled={isGenerating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="forest"
                disabled={isGenerating}
              >
                {isGenerating ? "Generating..." : "Generate Document"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
