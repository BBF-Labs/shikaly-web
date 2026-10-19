"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { toast } from "sonner";

import {
  CartDiscountDialog,
  CartHeldListDialog,
  CartHoldDialog,
  CartMobileBar,
  CartPanel,
  ManagerPinDialog,
  PrinterAlert,
  ReceiptSharePanel,
  RefundDialog,
  PosGateLoader,
  SellCatalogue,
  SellLayout,
  SellDeviceGate,
  SellShiftGate,
  SellShortcutBar,
  SellSkeleton,
  SellSuccessView,
  SellTopBar,
  TenderDialog,
  type ICartDiscountTarget,
  type IManagerPinRequest,
  type IRefundSubmission,
} from "@/components/pos";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LoaderCircle } from "lucide-react";
import { useBarcodeScanner } from "@/hooks/use-barcode-scanner";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useNetworkStatus } from "@/hooks/use-network-status";
import {
  useBarcodeLookupMutation,
  useCheckoutMutation,
  useCurrentShiftQuery,
  useHeldCartsQuery,
  useHoldCartMutation,
  useManagerApprovalMutation,
  useProductSearchQuery,
  useReceiptPdfMutation,
  useReceiptQuery,
  useResumeCartMutation,
  useReturnMutation,
  useSellCatalogueQuery,
  useSendReceiptMutation,
} from "@/hooks/use-pos-sell";
import { useClaimDeviceMutation } from "@/hooks/use-devices";
import { usePairedDevice } from "@/hooks/use-paired-device";
import { useProfileQuery } from "@/hooks/use-profile";
import { useSellShortcuts } from "@/hooks/use-sell-shortcuts";
import { useSyncOperationsMutation } from "@/hooks/use-sync";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type {
  IManagerApproval,
  IPosApprovalStamp,
  IPosCheckoutRequest,
  IPosHeldCart,
  IPosPayment,
  IPosProduct,
  IPosQueuedSale,
  IPosSale,
  TMembershipRole,
  TPosDiscount,
  TReceiptChannel,
} from "@/interface";
import {
  createAttemptKeys,
  describeRequestError,
  downloadReceiptBlob,
  formatDayISO,
  getErrorCode,
  getOrCreateBrowserTerminalId,
  getErrorStatus,
  getItem,
  ROUTES,
  SEARCH,
  STORAGE_KEYS,
  useAuthStore,
  useScopeStore,
  buildOfflineSale,
  cartReducer,
  catalogueCategories,
  computeCartTotals,
  discountBps,
  EMPTY_CART,
  fromHeldCart,
  searchCatalogue,
  toHoldRequest,
  toLinePayloads,
  type TPosCartAction,
  canApprove,
  checkRefund,
  needsDiscountApproval,
  needsExpiredOverride,
  POS_POLICY_DEFAULTS,
  COUNTER_PRINTER_ID,
  describePrinterProblem,
  listPrinters,
  parsePrinterSimulation,
  printReceipt,
  type TPrinterStatus,
} from "@/lib";
import { ALL_FILTER_VALUE, formatDateTime, formatGHS } from "@/lib/utils";

/** Demo switches: `?printer=offline|paper-out` simulates a printer fault, `?solo=1` sells without a shift. */
const DEMO_PARAMS = { PRINTER: "printer", SOLO: "solo" } as const;
/** How long a server search waits after the last keystroke. */
const SEARCH_DEBOUNCE_MS = 200;
const EMPTY_QUEUE: IPosQueuedSale[] = [];

const PAIRING_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

const EXPIRED_REASONS = [
  "Customer informed and insists",
  "Prescriber's instruction",
  "Batch checked, still within use-by",
];

type TPendingApproval =
  | { kind: "expired"; product: IPosProduct }
  | { kind: "discount"; action: TPosCartAction | null; approvedBps: number }
  | { kind: "refund"; submission: IRefundSubmission; offline: boolean };

type TDiscountTargetRef = { kind: "cart" } | { kind: "line"; lineId: string };

interface ICompletedSale {
  sale: IPosSale;
  pendingSync: boolean;
  durationMs: number | null;
}

const newLineId = () => crypto.randomUUID();

function toStamp(approval: IManagerApproval): IPosApprovalStamp {
  return {
    ticket: approval.ticket,
    approvedBy: approval.approved_by.name,
    approverRole: approval.approved_by.role,
    reason: approval.reason,
  };
}

function discountActionFor(target: TDiscountTargetRef, discount: TPosDiscount | null): TPosCartAction {
  return target.kind === "cart"
    ? { type: "set_cart_discount", discount }
    : { type: "set_line_discount", lineId: target.lineId, discount };
}

/**
 * §21.4 C3, the high-speed selling screen: scanner, search, cart, hold/resume, cash and MoMo
 * checkout, and the §21.6 overrides (manager PIN for discounts above the cap and expired regulated
 * items, printer faults, offline refunds). Owns every read, write and navigation; the components
 * under `components/pos/` only render.
 */
function PosSellScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const hydrated = useIsHydrated();
  const online = useNetworkStatus();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const businessId = useScopeStore((state) => state.businessId);
  const scopeBranchId = useScopeStore((state) => state.branchId);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);

  const signedIn = hydrated && isAuthenticated;
  const businesses = useBusinessesQuery(signedIn);
  const profile = useProfileQuery(signedIn);
  const memberships = businesses.data;
  const membership =
    memberships?.find((candidate) => candidate.id === businessId) ??
    (memberships?.length === 1 ? memberships[0] : undefined);
  const branches = useBranchesQuery(membership?.id ?? "");
  const role = membership?.role ?? null;

  const policy = useMemo(
    () => ({ ...POS_POLICY_DEFAULTS, soloMode: POS_POLICY_DEFAULTS.soloMode || params.get(DEMO_PARAMS.SOLO) === "1" }),
    [params],
  );
  const counterStatus: TPrinterStatus = parsePrinterSimulation(params.get(DEMO_PARAMS.PRINTER));

  const ready = signedIn && !!membership && businessId === membership.id;
  const [pairedDevice, setPairedDevice] = usePairedDevice();
  const claimDevice = useClaimDeviceMutation();
  const shift = useCurrentShiftQuery(ready && !policy.soloMode && !!pairedDevice, pairedDevice?.device_id);
  const catalogue = useSellCatalogueQuery(ready, pairedDevice?.branch_id);
  const heldCarts = useHeldCartsQuery(ready && online);

  // Session guard and business scope.
  let redirectTo: string | null = null;
  if (hydrated && !isAuthenticated) redirectTo = ROUTES.CASHIER_PIN_SIGN_IN;
  else if (memberships && !membership) redirectTo = ROUTES.PORTAL;
  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);
  useEffect(() => {
    if (membership && businessId !== membership.id) setBusinessId(membership.id);
  }, [membership, businessId, setBusinessId]);

  const branchList = branches.data ?? [];
  const branch =
    branchList.find((candidate) => candidate.id === (membership?.branch_id ?? scopeBranchId)) ??
    branchList.find((candidate) => candidate.is_main) ??
    branchList[0];
  const cashierName = profile.data?.name ?? "Cashier";
  const [today] = useState(() => formatDayISO(new Date()));

  // Cart.
  const [cart, dispatch] = useReducer(cartReducer, EMPTY_CART);
  const totals = useMemo(() => computeCartTotals(cart, policy.inclusiveTaxBps), [cart, policy.inclusiveTaxBps]);
  const [highlightLineId, setHighlightLineId] = useState<string | null>(null);

  // Search and catalogue.
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>(ALL_FILTER_VALUE);
  const debouncedSearch = useDebounce(search.trim(), SEARCH_DEBOUNCE_MS);
  const serverSearch = useProductSearchQuery(debouncedSearch, ready && online && debouncedSearch.length >= SEARCH.MIN_LENGTH, pairedDevice?.branch_id);
  const products = useMemo(() => catalogue.data ?? [], [catalogue.data]);
  const categories = useMemo(() => catalogueCategories(products), [products]);
  const results = useMemo(() => {
    const activeCategory = category === ALL_FILTER_VALUE ? null : category;
    const local = searchCatalogue(products, search, activeCategory);
    if (!search.trim() || !serverSearch.data) return local;
    const seen = new Set(local.map((product) => product.id));
    const extra = searchCatalogue(serverSearch.data, "", activeCategory).filter((product) => !seen.has(product.id));
    return [...local, ...extra];
  }, [products, search, category, serverSearch.data]);

  // Dialogs.
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [discountTarget, setDiscountTarget] = useState<TDiscountTargetRef | null>(null);
  const [holdOpen, setHoldOpen] = useState(false);
  const [heldOpen, setHeldOpen] = useState(false);
  const [tenderOpen, setTenderOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<TPendingApproval | null>(null);
  const [approvalKey, setApprovalKey] = useState(0);
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [tenderKey, setTenderKey] = useState(0);
  const [tenderError, setTenderError] = useState<string | null>(null);
  const [holdError, setHoldError] = useState<string | null>(null);
  const [showEndShiftConfirm, setShowEndShiftConfirm] = useState(false);

  // Checkout, receipts, offline queue.
  const [completed, setCompleted] = useState<ICompletedSale | null>(null);
  const [recentSales, setRecentSales] = useState<IPosSale[]>([]);
  const [queue, setQueue] = useLocalStorage<IPosQueuedSale[]>(STORAGE_KEYS.POS_OFFLINE_QUEUE, EMPTY_QUEUE);
  const [syncing, setSyncing] = useState(false);
  const [selectedPrinterId, setSelectedPrinterId] = useState(COUNTER_PRINTER_ID);
  const [printerFailure, setPrinterFailure] = useState<{ printerId: string; status: Exclude<TPrinterStatus, "ready"> } | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const attemptKeys = useRef(createAttemptKeys()).current;
  const payStartedAt = useRef(0);

  // Returns.
  const [lookupNumber, setLookupNumber] = useState("");
  const [refundResult, setRefundResult] = useState<{ refundNumber: string; amountMinor: number; approvedBy: string | null } | null>(null);
  const [refundError, setRefundError] = useState<string | null>(null);
  const receiptQuery = useReceiptQuery(online ? lookupNumber : "");

  const barcodeLookup = useBarcodeLookupMutation();
  const holdCart = useHoldCartMutation();
  const resumeCart = useResumeCartMutation();
  const checkout = useCheckoutMutation();
  const syncCheckout = useCheckoutMutation();
  const approval = useManagerApprovalMutation();
  const sendReceipt = useSendReceiptMutation();
  const receiptPdf = useReceiptPdfMutation();
  const processReturn = useReturnMutation();
  const syncOperations = useSyncOperationsMutation();

  const anyDialogOpen =
    !!discountTarget || holdOpen || heldOpen || tenderOpen || refundOpen || !!pendingApproval || mobileCartOpen;

  const focusSearch = () => {
    setMobileCartOpen(false);
    searchRef.current?.focus();
  };

  const addToCart = (product: IPosProduct, override: IPosApprovalStamp | null = null) => {
    const stock =
      typeof product.stock_qty === "number"
        ? product.stock_qty
        : Number((product as any).stock ?? (product as any).quantity_on_hand ?? (product as any).quantity ?? 0);
    if (Number.isNaN(stock) || stock <= 0) {
      toast.error(`${product.name} is out of stock.`);
      return;
    }
    const existing = !override ? cart.lines.find((line) => line.product.id === product.id && !line.override) : undefined;
    if (existing && existing.quantity >= stock) {
      toast.warning(`Cannot add more than ${stock} in stock for ${product.name}.`);
      return;
    }
    const lineId = newLineId();
    dispatch({ type: "add", product: { ...product, stock_qty: stock }, lineId, override });
    setHighlightLineId(existing?.lineId ?? lineId);
  };

  const openApproval = (next: TPendingApproval) => {
    setApprovalError(null);
    setApprovalKey((key) => key + 1);
    setPendingApproval(next);
  };

  /** Adds a product, routing an expired regulated batch through the manager override first. */
  const handleAddProduct = (product: IPosProduct) => {
    if (completed) setCompleted(null);
    if (needsExpiredOverride(product, today)) {
      setApprovalError(null);
      setApprovalKey((key) => key + 1);
      setPendingApproval({ kind: "expired", product });
      return;
    }
    addToCart(product);
    setSearch("");
  };

  const handleScan = (code: string, source: { fromField: boolean }) => {
    if (source.fromField) setSearch("");
    const match = products.find((product) => product.barcode === code || product.sku === code);
    if (match) {
      handleAddProduct(match);
      return;
    }
    if (!online) {
      toast.error(`${code} isn't in this till's offline catalogue.`);
      return;
    }
    barcodeLookup.mutate(code, {
      onSuccess: handleAddProduct,
      onError: () => toast.error(`No product has the barcode ${code}.`),
    });
  };

  useBarcodeScanner(handleScan, { enabled: ready && !anyDialogOpen });

  // Discounts.
  const discountTargetInfo: ICartDiscountTarget | null = useMemo(() => {
    if (!discountTarget) return null;
    if (discountTarget.kind === "cart") {
      return { label: "Whole sale", baseMinor: totals.grossMinor - totals.lineDiscountMinor, current: cart.cartDiscount };
    }
    const line = cart.lines.find((candidate) => candidate.lineId === discountTarget.lineId);
    return line
      ? { label: line.product.name, baseMinor: line.product.price_minor * line.quantity, current: line.discount }
      : null;
  }, [discountTarget, cart, totals]);

  const discountWouldNeedApproval = (discount: TPosDiscount) => {
    if (!discountTarget) return false;
    const next = cartReducer(cart, discountActionFor(discountTarget, discount));
    return needsDiscountApproval(next, computeCartTotals(next), policy, role);
  };

  const handleApplyDiscount = (discount: TPosDiscount | null) => {
    if (!discountTarget) return;
    const action = discountActionFor(discountTarget, discount);
    const next = cartReducer(cart, action);
    const nextTotals = computeCartTotals(next);
    setDiscountTarget(null);
    if (discount && needsDiscountApproval(next, nextTotals, policy, role)) {
      openApproval({ kind: "discount", action, approvedBps: discountBps(nextTotals) });
      return;
    }
    dispatch(action);
  };

  // Hold and resume.
  const holdDisabledReason = online ? null : "Holding a sale needs a connection.";
  const openHold = () => {
    if (cart.lines.length === 0 || holdDisabledReason) return;
    setHoldError(null);
    setMobileCartOpen(false);
    setHoldOpen(true);
  };
  const handleHold = (reason: string) => {
    const effectiveDeviceId = pairedDevice?.device_id ?? getOrCreateBrowserTerminalId();
    const effectiveBranchId = pairedDevice?.branch_id ?? branch?.id ?? "";
    const cleanReason = reason.trim();
    const holdPayload = {
      ...toHoldRequest(cart, cleanReason, totals, cleanReason),
      reason: cleanReason || undefined,
      label: cleanReason || undefined,
      branch_id: effectiveBranchId,
      device_id: effectiveDeviceId,
      shift_id: policy.soloMode ? null : (shift.data?.id ?? null),
      operation_id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : undefined,
    };
    holdCart.mutate(holdPayload, {
      onSuccess: (held) => {
        dispatch({ type: "clear" });
        setHoldOpen(false);
        const resolvedTitle = held?.reason || held?.label || held?.reference || "Held sale";
        toast.success(`Sale held: “${resolvedTitle}”.`);
        focusSearch();
      },
      onError: (error) => setHoldError(describeRequestError(error)),
    });
  };
  const handleResume = (held: IPosHeldCart) => {
    resumeCart.mutate(held.id, {
      onSuccess: (resumed) => {
        const resolved = {
          ...held,
          ...resumed,
          label: resumed?.reason || resumed?.label || held?.reason || held?.label || "Held sale",
        };
        dispatch({ type: "replace", state: fromHeldCart(resolved, products, newLineId) });
        setHeldOpen(false);
        setCompleted(null);
        toast.success(`Resumed “${resolved.label}”.`);
      },
      onError: (error) => toast.error(describeRequestError(error)),
    });
  };

  // Paying.
  const openTender = () => {
    if (cart.lines.length === 0) return;
    setMobileCartOpen(false);
    if (needsDiscountApproval(cart, totals, policy, role)) {
      openApproval({ kind: "discount", action: null, approvedBps: discountBps(totals) });
      return;
    }
    setTenderError(null);
    setTenderKey((key) => key + 1);
    payStartedAt.current = performance.now();
    setTenderOpen(true);
  };

  const finishSale = (sale: IPosSale, pendingSync: boolean) => {
    setCompleted({ sale, pendingSync, durationMs: pendingSync ? null : performance.now() - payStartedAt.current });
    setRecentSales((current) => [sale, ...current]);
    setTenderOpen(false);
    setPrinterFailure(null);
    setSentMessage(null);
    dispatch({ type: "clear" });
  };

  const queueOffline = (request: IPosCheckoutRequest, idempotencyKey: string) => {
    const recordedAt = new Date().toISOString();
    const preview = buildOfflineSale({
      request,
      state: cart,
      totals,
      idempotencyKey,
      meta: { business_name: membership?.name ?? "", branch_name: branch?.name ?? "", cashier_name: cashierName },
      recordedAt,
    });
    const current = getItem<IPosQueuedSale[]>(STORAGE_KEYS.POS_OFFLINE_QUEUE) ?? [];
    setQueue([...current, { idempotencyKey, request: { ...request, offline_recorded_at: recordedAt }, preview }]);
    finishSale(preview, true);
  };

  const handleConfirmPayment = (payment: IPosPayment | IPosPayment[]) => {
    const paymentList = Array.isArray(payment) ? payment : [payment];
    const effectiveDeviceId = pairedDevice?.device_id ?? getOrCreateBrowserTerminalId();
    const effectiveBranchId = pairedDevice?.branch_id ?? branch?.id ?? "";
    const request: IPosCheckoutRequest = {
      operation_id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : undefined,
      branch_id: effectiveBranchId,
      device_id: effectiveDeviceId,
      shift_id: policy.soloMode ? null : (shift.data?.id ?? null),
      lines: toLinePayloads(cart),
      cart_discount_minor: totals.cartDiscountMinor,
      discount_override_ticket: cart.discountApproval?.ticket ?? null,
      payments: paymentList,
    };
    const idempotencyKey = attemptKeys.keyFor("checkout", request);
    if (!online) {
      attemptKeys.settle("checkout", request);
      queueOffline(request, idempotencyKey);
      return;
    }
    setTenderError(null);
    checkout.mutate(
      { body: request, idempotencyKey },
      {
        onSuccess: (sale) => {
          attemptKeys.settle("checkout", request);
          finishSale(sale, false);
        },
        onError: (error) => {
          // No answer at all: keep the sale on the till rather than lose it.
          if (getErrorStatus(error) === undefined) {
            attemptKeys.settle("checkout", request);
            queueOffline(request, idempotencyKey);
            return;
          }
          setTenderError(describeRequestError(error));
        },
      },
    );
  };

  // Replays offline sales once the connection is back, oldest first, with their original keys.
  useEffect(() => {
    if (!online || queue.length === 0 || syncing) return;
    let cancelled = false;
    const replay = async () => {
      setSyncing(true);
      let synced = 0;
      const queuedSales = getItem<IPosQueuedSale[]>(STORAGE_KEYS.POS_OFFLINE_QUEUE) ?? [];

      // Attempt atomic batch sync upload via /v1/sync/operations if terminal device ID is available
      const terminalDeviceId = pairedDevice?.device_id ?? getItem<string>(STORAGE_KEYS.BROWSER_TERMINAL_ID);
      if (terminalDeviceId && queuedSales.length > 0) {
        try {
          await syncOperations.mutateAsync({
            device_id: terminalDeviceId,
            business_id: businessId || undefined,
            operations: queuedSales.map((entry) => ({
              operation_id: entry.idempotencyKey,
              type: "sale",
              payload: {
                ...entry.request,
                receipt_number: entry.preview.receipt_number,
                total_minor: entry.preview.total_minor,
              },
            })),
          });
        } catch {
          // Fall back gracefully to individual checkout replay
        }
      }

      for (const entry of queuedSales) {
        if (cancelled) break;
        try {
          await syncCheckout.mutateAsync({ body: entry.request, idempotencyKey: entry.idempotencyKey });
          const remaining = (getItem<IPosQueuedSale[]>(STORAGE_KEYS.POS_OFFLINE_QUEUE) ?? []).filter(
            (queued) => queued.idempotencyKey !== entry.idempotencyKey,
          );
          setQueue(remaining.length ? remaining : null);
          synced += 1;
        } catch (error) {
          const errMessage = describeRequestError(error);
          if (errMessage.toLowerCase().includes("stock") || errMessage.toLowerCase().includes("negative")) {
            toast.warning(`Conflict in offline sale ${entry.preview.receipt_number}: ${errMessage}`);
          } else {
            toast.error(`Couldn't sync offline sale ${entry.preview.receipt_number}: ${errMessage}`);
          }
          break;
        }
      }
      if (synced > 0) toast.success(`${synced} offline ${synced === 1 ? "sale" : "sales"} synced.`);
      setSyncing(false);
    };
    void replay();
    return () => {
      cancelled = true;
    };
    // Re-run only when the connection or queue size changes, not on every mutation state change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, queue.length]);

  // Printing.
  const printers = listPrinters(counterStatus);
  const handlePrint = (printerId: string = selectedPrinterId) => {
    const printer = printers.find((candidate) => candidate.id === printerId) ?? printers[0];
    const result = printReceipt(printer, () => window.print());
    if (result.ok) {
      setPrinterFailure(null);
      setSelectedPrinterId(printer.id);
    } else {
      setPrinterFailure({ printerId: result.printerId, status: result.status });
    }
  };

  const startNewSale = () => {
    setCompleted(null);
    setPrinterFailure(null);
    setSentMessage(null);
    requestAnimationFrame(() => searchRef.current?.focus());
  };

  const handleSendReceipt = (channel: TReceiptChannel, recipient: string) => {
    if (!completed) return;
    sendReceipt.mutate(
      { receipt: completed.sale.receipt_number, channel, recipient },
      {
        onSuccess: () => setSentMessage(`Receipt texted to ${recipient}.`),
        onError: (error) => toast.error(describeRequestError(error)),
      },
    );
  };

  const handleDownloadPdf = async () => {
    if (!completed) return;
    const receiptNumber = completed.sale.receipt_number;
    try {
      const blob = await receiptPdf.mutateAsync(receiptNumber);
      downloadReceiptBlob(blob, `receipt-${receiptNumber}.pdf`);
      toast.success(`Receipt ${receiptNumber} PDF downloaded`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  // Returns.
  const refundReceipt = online
    ? (receiptQuery.data ?? null)
    : (recentSales.find((sale) => sale.receipt_number === lookupNumber) ?? null);
  const refundLookupError = online
    ? receiptQuery.isError
      ? describeRequestError(receiptQuery.error)
      : null
    : lookupNumber && !refundReceipt
      ? "Offline, only receipts from this till's current session can be found."
      : null;
  const assessRefund = (amountMinor: number) =>
    checkRefund({ online, amountMinor, role, policy, formatAmount: formatGHS });

  const openRefund = () => {
    setMobileCartOpen(false);
    setLookupNumber("");
    setRefundResult(null);
    setRefundError(null);
    setRefundOpen(true);
  };

  const submitReturn = (submission: IRefundSubmission, stamp: IPosApprovalStamp | null) => {
    setRefundError(null);
    processReturn.mutate(
      {
        receipt_number: submission.receiptNumber,
        lines: submission.lines,
        reason: submission.reason,
        refund_method: submission.method,
        override_ticket: stamp?.ticket ?? null,
      },
      {
        onSuccess: (result) =>
          setRefundResult({ refundNumber: result.refund_number, amountMinor: result.amount_minor, approvedBy: stamp?.approvedBy ?? null }),
        onError: (error) => setRefundError(describeRequestError(error)),
      },
    );
  };

  const handleRefundSubmit = (submission: IRefundSubmission) => {
    const decision = assessRefund(submission.amountMinor);
    if (!decision.allowed) return;
    if (decision.needsManagerPin) {
      openApproval({ kind: "refund", submission, offline: !online });
      return;
    }
    submitReturn(submission, null);
  };

  // Manager PIN.
  const pinRequest: IManagerPinRequest | null = (() => {
    if (!pendingApproval) return null;
    if (pendingApproval.kind === "expired") {
      const expiresOn = pendingApproval.product.batch?.expires_on;
      return {
        title: "Sell an expired item?",
        summary: `${pendingApproval.product.name} (batch ${pendingApproval.product.batch?.batch_number ?? "unknown"}) expired on ${formatDateTime(expiresOn ? `${expiresOn}T00:00:00` : null).split(",")[0]}. It's a regulated item: a manager has to approve and record why.`,
        reasonRequired: true,
        reasonSuggestions: EXPIRED_REASONS,
        confirmLabel: "Approve and add",
      };
    }
    if (pendingApproval.kind === "discount") {
      const percent = (pendingApproval.approvedBps / 100).toFixed(pendingApproval.approvedBps % 100 === 0 ? 0 : 1);
      return {
        title: `Approve a ${percent}% discount`,
        summary: `Cashiers can discount up to ${policy.cashierDiscountCapPercent}% of a sale. A manager or owner must approve anything above that.`,
        reasonRequired: false,
        confirmLabel: "Approve discount",
      };
    }
    return {
      title: `Approve a ${formatGHS(pendingApproval.submission.amountMinor)} refund`,
      summary: pendingApproval.offline
        ? `This till is offline. Offline refunds are capped at ${formatGHS(policy.offlineRefundCapMinor)} and need a manager's PIN.`
        : `Refunding against ${pendingApproval.submission.receiptNumber}: ${pendingApproval.submission.reason}.`,
      reasonRequired: true,
      reasonSuggestions: [pendingApproval.submission.reason],
      confirmLabel: "Approve refund",
    };
  })();

  const handleApprovalSubmit = ({ pin, reason }: { pin: string; reason: string }) => {
    if (!pendingApproval) return;
    const current = pendingApproval;
    const actionType =
      current.kind === "expired"
        ? "pos.expired_item"
        : current.kind === "discount"
          ? "pos.discount"
          : current.offline
            ? "pos.offline_refund"
            : "pos.refund";
    const details: Record<string, unknown> =
      current.kind === "expired"
        ? { product_id: current.product.id, batch: current.product.batch }
        : current.kind === "discount"
          ? { discount_bps: current.approvedBps, gross_minor: totals.grossMinor }
          : { receipt_number: current.submission.receiptNumber, amount_minor: current.submission.amountMinor };

    setApprovalError(null);
    approval.mutate(
      { action_type: actionType, manager_pin: pin, reason: reason || null, details },
      {
        onSuccess: (approved) => {
          const stamp = toStamp(approved);
          setPendingApproval(null);
          toast.success(`Approved by ${stamp.approvedBy}.`);
          if (current.kind === "expired") {
            addToCart(current.product, stamp);
            setSearch("");
          } else if (current.kind === "discount") {
            if (current.action) dispatch(current.action);
            dispatch({ type: "approve_discount", approval: stamp, approvedBps: current.approvedBps });
          } else {
            submitReturn(current.submission, stamp);
          }
        },
        onError: (error) => setApprovalError(describeRequestError(error)),
      },
    );
  };

  useSellShortcuts(
    {
      F2: focusSearch,
      F4: openHold,
      F8: openTender,
      F9: openRefund,
    },
    ready && !anyDialogOpen && !completed,
  );

  // Gates.
  if (!signedIn || Boolean(redirectTo)) {
    return <PosGateLoader message="Connecting till session…" />;
  }

  const handlePairFromGate = ({ branchId: pairBranchId, name }: { branchId: string; name: string }) => {
    if (!businessId) return;
    claimDevice.mutate(
      {
        business_id: businessId,
        branch_id: pairBranchId,
        name,
        mode: "cloud",
        platform: "web",
        user_agent: typeof navigator === "undefined" ? null : navigator.userAgent,
      },
      {
        onSuccess: (result) => {
          setPairedDevice({
            device_id: result.device.id,
            device_token: result.device_token,
            name: result.device.name,
            business_id: result.device.business_id,
            business_name: membership?.name ?? "Your shop",
            business_code: membership?.business_code ?? null,
            branch_id: result.device.branch_id,
            branch_name: branchList.find((b) => b.id === result.device.branch_id)?.name ?? "Your branch",
            pin_length: result.pin_length,
            paired_at: result.device.paired_at,
          });
          toast.success(`This browser is now paired as ${result.device.name}.`);
        },
        onError: (err) => {
          toast.error(describeRequestError(err));
        },
      },
    );
  };

  // Pre-gate: if device is not paired yet for this business, NEVER render SellSkeleton or till layout!
  if (!pairedDevice || pairedDevice.business_id !== businessId) {
    if (!membership || businessId !== membership.id || branches.isPending) {
      return <PosGateLoader message="Loading till registration…" />;
    }
    return (
      <SellDeviceGate
        businessName={membership.name ?? "Your shop"}
        branches={branchList}
        defaultBranchId={branch?.id ?? branchList[0]?.id ?? ""}
        canPair={!!role && PAIRING_ROLES.includes(role)}
        onPair={handlePairFromGate}
        pending={claimDevice.isPending}
        error={claimDevice.error ? describeRequestError(claimDevice.error) : null}
      />
    );
  }

  const resolvedBranchName =
    (pairedDevice.branch_name && !pairedDevice.branch_name.includes("-") ? pairedDevice.branch_name : null) ??
    branchList.find((b) => b.id === (pairedDevice.branch_id || branch?.id))?.name ??
    branch?.name ??
    "this branch";

  if (!policy.soloMode) {
    if (shift.isPending || shift.isLoading || (shift.isFetching && !shift.data) || profile.isPending || branches.isPending || !membership || businessId !== membership.id) {
      return <PosGateLoader title={pairedDevice.name} message="Checking register shift status…" />;
    }
    if (shift.isError) {
      return (
        <SellShiftGate
          state="error"
          cashierName={cashierName}
          branchName={resolvedBranchName}
          message={describeRequestError(shift.error)}
          onRetry={() => void shift.refetch()}
          retrying={shift.isFetching}
        />
      );
    }
    if (!shift.data || shift.data.status !== "open") {
      return (
        <SellShiftGate
          state="no-shift"
          cashierName={cashierName}
          branchName={resolvedBranchName}
        />
      );
    }
  }

  if (catalogue.isPending) {
    return <SellSkeleton />;
  }

  const cartPanel = (
    <CartPanel
      className="flex-1"
      lines={cart.lines}
      totals={totals}
      cartDiscount={cart.cartDiscount}
      discountApprovedBy={cart.discountApproval?.approvedBy ?? null}
      highlightLineId={highlightLineId}
      onIncrement={(lineId) => {
        const candidate = cart.lines.find((line) => line.lineId === lineId);
        const stock = typeof candidate?.product.stock_qty === "number"
          ? candidate.product.stock_qty
          : Number((candidate?.product as any)?.stock ?? (candidate?.product as any)?.quantity_on_hand ?? (candidate?.product as any)?.quantity ?? 0);
        if (candidate && candidate.quantity >= stock) {
          toast.warning(`Cannot add more than ${stock} in stock for ${candidate.product.name}.`);
          return;
        }
        dispatch({ type: "increment", lineId });
        setHighlightLineId(lineId);
      }}
      onDecrement={(lineId) => dispatch({ type: "decrement", lineId })}
      onRemove={(lineId) => dispatch({ type: "remove", lineId })}
      onLineDiscount={(lineId) => setDiscountTarget({ kind: "line", lineId })}
      onCartDiscount={() => setDiscountTarget({ kind: "cart" })}
      onClear={() => dispatch({ type: "clear" })}
      onHold={openHold}
      onPay={openTender}
      holdDisabledReason={holdDisabledReason}
    />
  );

  const handleEndShift = () => {
    setShowEndShiftConfirm(true);
  };

  const failure = printerFailure ? describePrinterProblem(printerFailure.status) : null;

  return (
    <>
      <SellLayout
        topBar={
          <SellTopBar
            businessName={membership?.name ?? "Store"}
            branchName={resolvedBranchName}
            tillName={pairedDevice.name}
            cashierName={cashierName}
            shiftLabel={shift.data ? `Shift open since ${formatDateTime(shift.data.opened_at)}` : null}
            soloMode={policy.soloMode}
            online={online}
            queuedCount={queue.length}
            syncing={syncing}
            heldCount={heldCarts.data?.length ?? 0}
            onOpenHeld={() => {
              setMobileCartOpen(false);
              setHeldOpen(true);
            }}
            onOpenRefund={openRefund}
            onEndShift={handleEndShift}
          />
        }
        banner={
          !online ? (
            <p role="status" className="shrink-0 bg-alert-soft px-4 py-2 text-center text-sm font-medium text-alert-ink print:hidden">
              Offline. Keep selling: sales are saved on this till and sync when the connection returns. Refunds are paused.
            </p>
          ) : null
        }
        catalogue={
          <SellCatalogue
            products={results}
            categories={categories}
            activeCategory={category}
            onCategoryChange={setCategory}
            search={search}
            onSearchChange={setSearch}
            onSubmitCode={(code) => handleScan(code, { fromField: true })}
            onAdd={handleAddProduct}
            isExpired={(product) => needsExpiredOverride(product, today)}
            searchRef={searchRef}
            loading={catalogue.isPending}
            error={catalogue.isError ? describeRequestError(catalogue.error) : null}
            onRetry={() => void catalogue.refetch()}
            searching={serverSearch.isFetching}
            cartQuantities={cart.lines.reduce((acc, line) => {
              acc[line.product.id] = (acc[line.product.id] ?? 0) + line.quantity;
              return acc;
            }, {} as Record<string, number>)}
          />
        }
        cart={cartPanel}
        mobileCart={
          <CartMobileBar totals={totals} open={mobileCartOpen} onOpenChange={setMobileCartOpen} onPay={openTender}>
            {cartPanel}
          </CartMobileBar>
        }
        success={
          completed ? (
            <SellSuccessView
              sale={completed.sale}
              pendingSync={completed.pendingSync}
              durationMs={completed.durationMs}
              onPrint={() => handlePrint()}
              onDownloadPdf={handleDownloadPdf}
              isDownloadingPdf={receiptPdf.isPending}
              onNewSale={startNewSale}
              printerAlert={
                failure && printerFailure ? (
                  <PrinterAlert
                    title={failure.title}
                    hint={failure.hint}
                    printers={printers}
                    failedPrinterId={printerFailure.printerId}
                    onRetry={() => handlePrint(printerFailure.printerId)}
                    onUsePrinter={(printerId) => handlePrint(printerId)}
                    onDigitalReceipt={() => {
                      phoneRef.current?.scrollIntoView({ block: "center" });
                      phoneRef.current?.focus();
                    }}
                    onDismiss={() => setPrinterFailure(null)}
                  />
                ) : null
              }
              sharePanel={
                <ReceiptSharePanel
                  key={completed.sale.receipt_number}
                  sale={completed.sale}
                  phoneRef={phoneRef}
                  onSend={handleSendReceipt}
                  sending={sendReceipt.isPending}
                  sentMessage={sentMessage}
                  canSendFromShikaly={online && !completed.pendingSync}
                />
              }
            />
          ) : null
        }
        shortcutBar={<SellShortcutBar />}
      />

      {discountTargetInfo && (
        <CartDiscountDialog
          key={`${discountTarget?.kind}-${discountTarget?.kind === "line" ? discountTarget.lineId : "cart"}`}
          target={discountTargetInfo}
          capPercent={canApprove(role) ? null : policy.cashierDiscountCapPercent}
          exceedsCap={discountWouldNeedApproval}
          onCancel={() => setDiscountTarget(null)}
          onApply={handleApplyDiscount}
        />
      )}

      {holdOpen && (
        <CartHoldDialog
          open
          itemCount={totals.itemCount}
          totalMinor={totals.totalMinor}
          pending={holdCart.isPending}
          error={holdError}
          onCancel={() => setHoldOpen(false)}
          onHold={handleHold}
        />
      )}

      <CartHeldListDialog
        open={heldOpen}
        heldCarts={heldCarts.data ?? []}
        loading={heldCarts.isPending && online}
        error={!online ? "Held sales need a connection." : heldCarts.isError ? describeRequestError(heldCarts.error) : null}
        cartHasItems={cart.lines.length > 0}
        resumingId={resumeCart.isPending ? (resumeCart.variables ?? null) : null}
        onClose={() => setHeldOpen(false)}
        onResume={handleResume}
      />

      {tenderOpen && (
        <TenderDialog
          key={tenderKey}
          open
          totalMinor={totals.totalMinor}
          itemCount={totals.itemCount}
          pending={checkout.isPending}
          error={tenderError}
          offline={!online}
          cardEnabled={false}
          onCancel={() => setTenderOpen(false)}
          onConfirm={handleConfirmPayment}
        />
      )}

      {refundOpen && (
        <RefundDialog
          open
          onClose={() => setRefundOpen(false)}
          onLookup={(receiptNumber) => setLookupNumber(receiptNumber)}
          receipt={refundReceipt}
          lookupPending={online && receiptQuery.isFetching}
          lookupError={refundLookupError}
          assess={assessRefund}
          onSubmit={handleRefundSubmit}
          submitPending={processReturn.isPending}
          submitError={refundError}
          result={refundResult}
        />
      )}

      <ManagerPinDialog
        key={approvalKey}
        request={pinRequest}
        onCancel={() => setPendingApproval(null)}
        onSubmit={handleApprovalSubmit}
        pending={approval.isPending}
        error={approvalError}
      />

      <ConfirmDialog
        open={showEndShiftConfirm}
        onOpenChange={setShowEndShiftConfirm}
        title="End shift & close register?"
        description={
          cart.lines.length > 0
            ? `You have ${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"} in your active cart. You can hold this sale first, or proceed to leave the till and count the cash drawer.`
            : "This will take you to the blind cash count to verify your drawer float and close your shift."
        }
        confirmLabel="Proceed to cash count"
        cancelLabel="Stay on till"
        variant="forest"
        onConfirm={() => {
          setShowEndShiftConfirm(false);
          router.push(ROUTES.POS_SHIFT_CLOSE);
        }}
      />
    </>
  );
}

export default function PosSellPage() {
  return (
    <Suspense fallback={<PosGateLoader message="Opening POS…" />}>
      <PosSellScreen />
    </Suspense>
  );
}
