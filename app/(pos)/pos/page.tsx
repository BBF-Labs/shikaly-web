"use client";

import { useAccess } from "@/hooks/use-access";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

import {
  CartDiscountDialog,
  CartHeldListDialog,
  CartHoldDialog,
  CartMobileBar,
  CartPanel,
  CheckoutLinkDialog,
  WaitingListDialog,
  ServingBanner,
  type IWaitingEntry,
  DisplayControlBar,
  CustomerScreenDialog,
  ManagerPinDialog,
  AwaitingPaymentsTray,
  ManualClaimDialog,
  PendingPaymentDialog,
  StuckPaymentsList,
  PrinterAlert,
  ReceiptSharePanel,
  RefundDialog,
  CashMovementDialog,
  type ICashMovementDraft,
  PosGateLoader,
  SellCatalogue,
  VariantPicker,
  SellLayout,
  SellShiftGate,
  SellShortcutBar,
  SellSkeleton,
  SellSuccessView,
  SellSuspendedGate,
  SellTopBar,
  TenderDialog,
  type ICartDiscountTarget,
  type ICheckoutLinkLeg,
  type IManagerPinRequest,
  type IRefundSubmission,
} from "@/components/pos";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LoaderCircle } from "lucide-react";
import { useBarcodeScanner } from "@/hooks/use-barcode-scanner";
import { useDebounce } from "@/hooks/use-debounce";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useTaxCodesQuery } from "@/hooks/use-reference";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useSound } from "@/hooks/use-sound";
import { useNotificationFeed } from "@/hooks/use-notifications";
import { useOfflineQueue } from "@/hooks/use-offline-queue";
import {
  useBarcodeLookupMutation,
  useCancelPaymentMutation,
  useCheckoutMutation,
  useIssuePaymentLinkMutation,
  useHeldCartsQuery,
  useHoldCartMutation,
  useManagerApprovalMutation,
  useOrderQuery,
  useProductSearchQuery,
  useReceiptChannelsQuery,
  useReceiptPdfMutation,
  useReceiptQuery,
  useResumeCartMutation,
  useReturnMutation,
  useSellCatalogueQuery,
  useSendReceiptMutation,
} from "@/hooks/use-pos-sell";
import { useCreateCashMovementMutation, useCurrentShiftQuery } from "@/hooks/use-shifts";
import { useTillIdentity, useTillRefresh, useTillSeed } from "@/hooks/use-till";
import { PushPrompt } from "@/components/layout/push-prompt";
import { usePendingPaymentActions } from "@/hooks/use-pending-payment-actions";
import {
  useApproveCartSessionMutation,
  useCancelCartSessionMutation,
  useCartSessionsQuery,
  useClaimCartSessionMutation,
  useCompleteCartSessionMutation,
  useReleaseCartSessionMutation,
  useStartCartPaymentMutation,
  useTakeBackCartPaymentMutation,
} from "@/hooks/use-cart-sessions";
import { useServingCart } from "@/hooks/use-serving-cart";
import { usePaymentOptionsQuery, useShiftSettingsQuery, useUpdateShiftSettingsMutation } from "@/hooks/use-payment-options";
import { useTillDisplay } from "@/hooks/use-till-display";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { getPayLinkStatusRequest } from "@/services/pay.service";
import { calculateCartRequest, getOrderRequest } from "@/services/pos-sell.service";
import { useProfileQuery } from "@/hooks/use-profile";
import { useSellShortcuts } from "@/hooks/use-sell-shortcuts";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type {
  IManagerApproval,
  IPosApprovalStamp,
  IDisplayState,
  IDisplayTaxLine,
  IPosCheckoutRequest,
  IPosHeldCart,
  IPosPayment,
  IPosProduct,
  IPosSale,
  IPosSellable,
  TMembershipRole,
  TPosDiscount,
  TReceiptChannel,
} from "@/interface";
import {
  canAccessBackOffice,
  canMoveCash,
  canPairTerminal,
  describeCashMovement,
  toCashMovementRequest,
  clearSessionQueries,
  createAttemptKeys,
  describeRequestError,
  downloadReceiptBlob,
  formatDayISO,
  getErrorCode,
  findTillReceipt,
  isLocalShiftId,
  LOCAL_SHIFT_PREFIX,
  OFFLINE_SIGN_IN_COPY,
  saveTillReceipt,
  createOutboxEntry,
  getErrorStatus,
  ROUTES,
  SEARCH,
  useAuthStore,
  useScopeStore,
  can,
  buildOfflineSale,
  canQueueOffline,
  decideTenderOptions,
  describePosError,
  isIntegratedNotReady,
  isPendingPaymentOpen,
  lineDiscount,
  lineTotal,
  queryKeys,
  orderIdOf,
  PAYOUTS,
  createOfflineEntry,
  productCreateDependencies,
  cartReducer,
  catalogueCategories,
  computeCartTotals,
  discountBps,
  EMPTY_CART,
  findSellableByCode,
  flattenSellables,
  fromHeldCart,
  hasChoices,
  searchCatalogue,
  toHoldRequest,
  toLinePayloads,
  type TPosCartAction,
  checkRefund,
  needsDiscountApproval,
  needsExpiredOverride,
  POS_POLICY_DEFAULTS,
  decidePosShiftGate,
  isTillGateOpen,
  DRAWER_SHIFTS_CAPABILITY,
  COUNTER_PRINTER_ID,
  describePrinterProblem,
  listPrinters,
  parsePrinterSimulation,
  printReceipt,
  type TPrinterStatus,
  sumTaxBps, canManagePayouts, canDecideApprovals, platformFeeMinor, displayCartRevision, toDisplayCheckoutCart, toDisplayLines, type TSoundEvent } from "@/lib";
import {
  ALL_FILTER_VALUE,
  formatDateTime,
  formatReferenceCode,
} from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

// Demo switch: `?printer=offline|paper-out` simulates a printer fault.
const DEMO_PARAMS = { PRINTER: "printer" } as const;
const SEARCH_DEBOUNCE_MS = 200;

const EXPIRED_REASONS = [
  "Customer informed and insists",
  "Prescriber's instruction",
  "Batch checked, still within use-by",
];

type TPendingApproval =
  | { kind: "expired"; item: IPosSellable }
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
    approvedById: approval.approved_by.id,
    approverRole: approval.approved_by.role,
    reason: approval.reason,
  };
}

function discountActionFor(
  target: TDiscountTargetRef,
  discount: TPosDiscount | null,
): TPosCartAction {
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
  const { format: formatPrice } = useBusinessCurrency();
  const router = useRouter();
  const params = useSearchParams();
  const hydrated = useIsHydrated();
  const online = useNetworkStatus();
  const sound = useSound();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const offlineSession = useAuthStore((state) => !!state.offlineCashier);
  const lockTillFlag = useAuthStore((state) => state.lock);
  const businessId = useScopeStore((state) => state.businessId);
  const scopeBranchId = useScopeStore((state) => state.branchId);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const queryClient = useQueryClient();

  const handleLockTill = useCallback(() => {
    lockTillFlag();
    clearSessionQueries(queryClient);
    router.replace(ROUTES.TILL);
  }, [lockTillFlag, queryClient, router]);

  const signedIn = hydrated && isAuthenticated && !locked;

  // An offline sign-in has no server session; once the connection is back (and no sale is open) the cashier signs in online.
  const offlineHandoffDue = offlineSession && online;
  const businesses = useBusinessesQuery(signedIn);
  const profile = useProfileQuery(signedIn);
  const memberships = businesses.data;
  const membership =
    memberships?.find((candidate) => candidate.id === businessId) ??
    (memberships?.length === 1 ? memberships[0] : undefined);
  const branches = useBranchesQuery(membership?.id ?? "");
  const { has, resolved: membershipCapabilitiesResolved } =
    useBusinessCapabilities();
  const expiryBlock = has("expiry_block");
  const taxCodes = useTaxCodesQuery(membership?.country_code ?? undefined);
  const statutoryTaxBps = useMemo(
    () => sumTaxBps(taxCodes.data ?? []),
    [taxCodes.data],
  );
  const access = useAccess();
  const role = membership?.role ?? null;
  const authorities = profile.data?.authorities;
  const canPair = canPairTerminal(authorities);
  const canBackOffice = canAccessBackOffice(authorities);

  const counterStatus: TPrinterStatus = parsePrinterSimulation(
    params.get(DEMO_PARAMS.PRINTER),
  );

  const ready = signedIn && !!membership && businessId === membership.id;
  // The till's identity lives in IndexedDB; until that read resolves only the neutral loader shows.
  const { identity: pairedDevice, resolved: tillResolved } = useTillIdentity();
  const tillSeeded = useTillSeed(pairedDevice?.device_id, pairedDevice?.branch_id);
  useTillRefresh(signedIn && online && !!pairedDevice);
  const capabilitiesResolved = ready && membershipCapabilitiesResolved;
  const shiftsEnabled = capabilitiesResolved;
  const policy = useMemo(
    () => ({
      ...POS_POLICY_DEFAULTS,
      shiftsEnabled,
      inclusiveTaxBps: statutoryTaxBps,
    }),
    [shiftsEnabled, statutoryTaxBps],
  );
  const shift = useCurrentShiftQuery(
    capabilitiesResolved && shiftsEnabled && !!pairedDevice,
    pairedDevice?.device_id,
  );
  const gate = decidePosShiftGate({
    capabilitiesResolved,
    shiftsEnabled,
    // Offline, the shift kept in IndexedDB (or the persisted query) is the answer; online it is re-read first.
    shiftFetchedThisMount: shift.isFetchedAfterMount || (!online && shift.data !== undefined),
    shiftError: shift.isError,
    shiftUnreachable: shift.isError && getErrorStatus(shift.error) === undefined,
    shift: shift.data,
  });
  const tillReady = ready && !!pairedDevice && isTillGateOpen(gate);
  const catalogue = useSellCatalogueQuery(tillReady && tillSeeded, pairedDevice?.branch_id, pairedDevice?.device_token);
  const heldCarts = useHeldCartsQuery(tillReady && online);
  const notificationFeed = useNotificationFeed(tillReady && online);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "l") {
        event.preventDefault();
        handleLockTill();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleLockTill]);

  // Session guard and business scope.
  let redirectTo: string | null = null;
  if (hydrated && (!isAuthenticated || locked)) redirectTo = ROUTES.TILL;
  else if (tillResolved && !pairedDevice) redirectTo = ROUTES.TILL;
  else if (memberships && !membership) redirectTo = ROUTES.TILL;
  else if (gate.kind === "counted") redirectTo = ROUTES.POS_SHIFT_CLOSE;
  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);
  useEffect(() => {
    if (pairedDevice && businessId !== pairedDevice.business_id) setBusinessId(pairedDevice.business_id);
    else if (!pairedDevice && membership && businessId !== membership.id) setBusinessId(membership.id);
  }, [pairedDevice, membership, businessId, setBusinessId]);

  const branchList = branches.data ?? [];
  const branch =
    branchList.find(
      (candidate) => candidate.id === (membership?.branch_id ?? scopeBranchId),
    ) ??
    branchList.find((candidate) => candidate.is_main) ??
    branchList[0];
  const cashierName = profile.data?.name ?? "Cashier";
  const [today] = useState(() => formatDayISO(new Date()));

  // Cart.
  const [cart, applyCart] = useReducer(cartReducer, EMPTY_CART);
  // While a customer is paying on their screen the cart is locked; this says why and offers to stop their payment.
  const cartLock = useRef<(() => void) | null>(null);
  const dispatch = useCallback((action: TPosCartAction) => {
    if (cartLock.current && action.type !== "clear") {
      cartLock.current();
      return;
    }
    applyCart(action);
  }, []);
  const totals = useMemo(
    () => computeCartTotals(cart, policy.inclusiveTaxBps),
    [cart, policy.inclusiveTaxBps],
  );
  const [highlightLineId, setHighlightLineId] = useState<string | null>(null);

  // Search and catalogue.
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>(ALL_FILTER_VALUE);
  const debouncedSearch = useDebounce(search.trim(), SEARCH_DEBOUNCE_MS);
  const serverSearch = useProductSearchQuery(
    debouncedSearch,
    tillReady && online && debouncedSearch.length >= SEARCH.MIN_LENGTH,
    pairedDevice?.branch_id,
  );
  const products = useMemo(() => catalogue.data ?? [], [catalogue.data]);
  const sellables = useMemo(() => flattenSellables(products), [products]);
  const [pickerProduct, setPickerProduct] = useState<IPosProduct | null>(null);

  // Waiting list: customers' shared carts, served live alongside the till's own sale.
  const cartSessions = useCartSessionsQuery(tillReady && online);
  const claimSession = useClaimCartSessionMutation();
  const releaseSession = useReleaseCartSessionMutation();
  const approveSession = useApproveCartSessionMutation();
  const startSessionPayment = useStartCartPaymentMutation();
  const takeBackSessionPayment = useTakeBackCartPaymentMutation();
  const completeSession = useCompleteCartSessionMutation();
  const cancelSession = useCancelCartSessionMutation();
  const { serving, begin: beginServing, end: endServing, markStatus } = useServingCart({
    cart,
    dispatchCart: dispatch,
    catalogue: sellables,
    makeLineId: newLineId,
    userId: profile.data?.id,
  });
  const canApproveCarts = can(profile.data?.authorities, "pos.carts.approve") || canDecideApprovals(profile.data?.authorities);
  const categories = useMemo(() => catalogueCategories(products), [products]);
  const results = useMemo(() => {
    const activeCategory = category === ALL_FILTER_VALUE ? null : category;
    const local = searchCatalogue(products, search, activeCategory);
    if (!search.trim() || !serverSearch.data) return local;
    const seen = new Set(local.map((product) => product.id));
    const extra = searchCatalogue(serverSearch.data, "", activeCategory).filter(
      (product) => !seen.has(product.id),
    );
    return [...local, ...extra];
  }, [products, search, category, serverSearch.data]);

  // Dialogs.
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [discountTarget, setDiscountTarget] =
    useState<TDiscountTargetRef | null>(null);
  const [holdOpen, setHoldOpen] = useState(false);
  const [heldOpen, setHeldOpen] = useState(false);
  const [tenderOpen, setTenderOpen] = useState(false);
  const [reviseOrderId, setReviseOrderId] = useState<string | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [cashMovementOpen, setCashMovementOpen] = useState(false);
  const [cashMovementError, setCashMovementError] = useState<string | null>(null);
  const createCashMovement = useCreateCashMovementMutation();
  const [pendingApproval, setPendingApproval] =
    useState<TPendingApproval | null>(null);
  const [approvalKey, setApprovalKey] = useState(0);
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [tenderKey, setTenderKey] = useState(0);
  const [tenderError, setTenderError] = useState<string | null>(null);
  const [tenderErrorCode, setTenderErrorCode] = useState<string | null>(null);
  const [providerWallet, setProviderWallet] = useState<string | null>(null);
  const [holdError, setHoldError] = useState<string | null>(null);
  const [showEndShiftConfirm, setShowEndShiftConfirm] = useState(false);

  // Checkout, receipts, offline queue.
  const [completed, setCompleted] = useState<ICompletedSale | null>(null);
  const [recentSales, setRecentSales] = useState<IPosSale[]>([]);
  const offlineQueue = useOfflineQueue();
  const [selectedPrinterId, setSelectedPrinterId] =
    useState(COUNTER_PRINTER_ID);
  const [printerFailure, setPrinterFailure] = useState<{
    printerId: string;
    status: Exclude<TPrinterStatus, "ready">;
  } | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const attemptKeys = useRef(createAttemptKeys()).current;
  const payStartedAt = useRef(0);

  // Returns.
  const [lookupNumber, setLookupNumber] = useState("");
  const [refundResult, setRefundResult] = useState<{
    refundNumber: string;
    documentId: string | null;
    amountMinor: number;
    approvedBy: string | null;
  } | null>(null);
  const [refundError, setRefundError] = useState<string | null>(null);
  const receiptQuery = useReceiptQuery(online ? lookupNumber : "");
  const [offlineReceipt, setOfflineReceipt] = useState<IPosSale | null>(null);
  useEffect(() => {
    if (online || !lookupNumber) return;
    let active = true;
    void findTillReceipt(lookupNumber)
      .catch(() => null)
      .then((sale) => {
        if (active) setOfflineReceipt(sale);
      });
    return () => {
      active = false;
    };
  }, [online, lookupNumber]);

  const barcodeLookup = useBarcodeLookupMutation();
  const holdCart = useHoldCartMutation();
  const resumeCart = useResumeCartMutation();
  const checkout = useCheckoutMutation();
  const issueLink = useIssuePaymentLinkMutation();
  const cancelLink = useCancelPaymentMutation();
  const tenderOptions = decideTenderOptions({
    collectionMode: membership?.payment_collection_mode,
    online,
  });
  const [linkSession, setLinkSession] = useState<{
    order: IPosSale;
    viaScreen: boolean;
    /** The customer started this payment by tapping a way to pay on their screen. */
    byCustomer?: boolean;
    links: { url: string; token: string; textedTo: string; amountMinor: number }[];
  } | null>(null);
  const linkStatuses = useQueries({
    queries: (linkSession?.links ?? []).map((link) => ({
      queryKey: queryKeys.pay.status(link.token),
      queryFn: () => getPayLinkStatusRequest(link.token),
      refetchInterval: 3000,
    })),
  });
  const linkStates = linkStatuses.map((query) => query.data?.status ?? "open");
  const allLinksPaid = linkStates.length > 0 && linkStates.every((status) => status === "paid");
  const { currency: displayCurrency } = useBusinessCurrency();
  const paymentOptionsQuery = usePaymentOptionsQuery(true);
  const customerFeeBp = paymentOptionsQuery.data?.fee_bearer === "customer" ? (paymentOptionsQuery.data.platform_fee_bp ?? 0) : 0;
  const [customerScreenOpen, setCustomerScreenOpen] = useState(false);
  const [screenQrHidden, setScreenQrHidden] = useState(false);
  const [displayTaxLines, setDisplayTaxLines] = useState<IDisplayTaxLine[]>([]);
  const shiftSettings = useShiftSettingsQuery(policy.shiftsEnabled ? shift.data?.id : null);
  const updateShiftSettings = useUpdateShiftSettingsMutation();
  const selfCheckoutOn = policy.shiftsEnabled ? !!shiftSettings.data?.self_checkout : !!paymentOptionsQuery.data?.self_checkout;
  // Moves on each time the cashier stops a payment the customer started, so their next tap is a new order.
  const [customerAttempt, setCustomerAttempt] = useState(0);
  const customerCanPay = selfCheckoutOn && online && !completed && !reviseOrderId && !serving && tenderOptions.blockedBy === null && cart.lines.length > 0 && (!linkSession || !!linkSession.byCustomer);
  const cartRevision = customerCanPay ? displayCartRevision(cart, totals.cartDiscountMinor, customerAttempt) : null;
  const displayCheckout = useMemo(() => (customerCanPay ? toDisplayCheckoutCart(cart, totals.cartDiscountMinor) : null), [customerCanPay, cart, totals.cartDiscountMinor]);
  const displayState = useMemo<IDisplayState>(() => {
    const lines = toDisplayLines(cart);
    const snapshot = {
      currency: displayCurrency ?? undefined,
      lines,
      totals: { subtotal_minor: totals.grossMinor, discount_minor: totals.discountMinor, tax_minor: totals.taxMinor, total_minor: totals.totalMinor },
      tax_lines: displayTaxLines,
      cart_revision: cartRevision,
    };
    if (completed) return { phase: "paid", currency: displayCurrency ?? undefined, totals: { total_minor: completed.sale.total_minor }, order_id: orderIdOf(completed.sale) };
    if (linkSession) {
      const unpaid = linkSession.links.find((_, index) => linkStates[index] !== "paid");
      const feeMinor = linkSession.links.length === 1 ? platformFeeMinor(linkSession.links[0].amountMinor, customerFeeBp) : 0;
      return {
        phase: "paying",
        ...snapshot,
        totals: feeMinor > 0 ? { ...snapshot.totals, service_fee_minor: feeMinor } : snapshot.totals,
        pay_url: screenQrHidden ? null : (unpaid?.url ?? null),
        pay_path: screenQrHidden || !unpaid ? null : `/pay/${unpaid.token}`,
        handover: !screenQrHidden,
      };
    }
    if (tenderOpen) return { phase: "paying", ...snapshot, pay_url: null };
    if (lines.length > 0) return { phase: "cart", ...snapshot };
    return { phase: "idle" };
  }, [cart, totals, completed, linkSession, linkStates, screenQrHidden, tenderOpen, displayCurrency, displayTaxLines, customerFeeBp, cartRevision]);
  const tillDisplay = useTillDisplay(
    pairedDevice?.device_id ?? "",
    pairedDevice?.branch_id ?? branch?.id ?? null,
    policy.shiftsEnabled ? (shift.data?.id ?? null) : null,
    displayState,
    displayCheckout,
  );
  const displayConnected = tillDisplay.connected;
  const customerStarted = tillDisplay.customerCheckout;
  useEffect(() => {
    if (!customerStarted || linkSession || completed || customerStarted.revision !== cartRevision) return;
    setTenderOpen(false);
    setScreenQrHidden(false);
    setLinkSession({
      order: customerStarted.order,
      viaScreen: true,
      byCustomer: true,
      links: [{ url: customerStarted.link.url, token: customerStarted.link.token, textedTo: "Customer screen", amountMinor: customerStarted.link.amount_minor }],
    });
  }, [customerStarted, linkSession, completed, cartRevision]);
  useEffect(() => {
    if (!linkSession) setScreenQrHidden(false);
  }, [linkSession]);
  useEffect(() => {
    if (!displayConnected || cart.lines.length === 0) {
      setDisplayTaxLines([]);
      return;
    }
    const timer = window.setTimeout(() => {
      calculateCartRequest({
        items: cart.lines.map((line) => ({ variant_id: line.item.variant_id, quantity: line.quantity, discount_minor: lineDiscount(line) })),
        discount_minor: totals.cartDiscountMinor,
      })
        .then((result) => setDisplayTaxLines(result.tax_lines ?? []))
        .catch(() => setDisplayTaxLines([]));
    }, 400);
    return () => window.clearTimeout(timer);
  }, [displayConnected, cart.lines, totals.cartDiscountMinor]);
  const [customerCartsOpen, setCustomerCartsOpen] = useState(false);
  const approval = useManagerApprovalMutation();
  const sendReceipt = useSendReceiptMutation();
  const receiptChannels = useReceiptChannelsQuery();
  const receiptPdf = useReceiptPdfMutation();
  const processReturn = useReturnMutation();

  const playSound = sound.play;
  const wasOnline = useRef(online);
  useEffect(() => {
    if (wasOnline.current === online) return;
    wasOnline.current = online;
    playSound(online ? "online" : "offline");
  }, [online, playSound]);
  useEffect(() => {
    if (!offlineHandoffDue || cart.lines.length > 0 || tenderOpen || completed) return;
    toast.info("This till is back online. Sign in again with your PIN to carry on.");
    handleLockTill();
  }, [offlineHandoffDue, cart.lines.length, tenderOpen, completed, handleLockTill]);
  useEffect(() => {
    if (tenderError) playSound("error");
  }, [tenderError, playSound]);

  const pendingPayments = usePendingPaymentActions({
    deviceId: pairedDevice?.device_id,
    onCompleted: (sale) => finishSale(sale, false),
    onCancelled: () =>
      toast.message("Payment cancelled. The cart is still here."),
  });
  const paymentPending = isPendingPaymentOpen(pendingPayments.state);
  const paymentFailed = pendingPayments.state.phase === "failed";
  useEffect(() => {
    if (paymentFailed) playSound("error");
  }, [paymentFailed, playSound]);

  const anyDialogOpen =
    !!discountTarget ||
    holdOpen ||
    heldOpen ||
    tenderOpen ||
    paymentPending ||
    refundOpen ||
    !!pendingApproval ||
    mobileCartOpen;

  const focusSearch = () => {
    setMobileCartOpen(false);
    searchRef.current?.focus();
  };

  const addToCart = (
    item: IPosSellable,
    override: IPosApprovalStamp | null = null,
    cue: TSoundEvent = "item_added",
  ) => {
    const stock = item.stock_qty;
    if (Number.isNaN(stock) || stock <= 0) {
      sound.play("error");
      toast.error(`${item.display_name} is out of stock.`);
      return;
    }
    const existing = !override
      ? cart.lines.find(
          (line) => line.item.variant_id === item.variant_id && !line.override,
        )
      : undefined;
    if (existing && existing.quantity >= stock) {
      sound.play("error");
      toast.warning(
        `Cannot add more than ${stock} in stock for ${item.display_name}.`,
      );
      return;
    }
    const lineId = newLineId();
    sound.play(cue);
    dispatch({ type: "add", item, lineId, override });
    setHighlightLineId(existing?.lineId ?? lineId);
  };

  const openApproval = (next: TPendingApproval) => {
    setApprovalError(null);
    setApprovalKey((key) => key + 1);
    setPendingApproval(next);
  };

  /** Adds a variant, routing an expired regulated batch through the manager override first. */
  const handleAddItem = (item: IPosSellable, cue: TSoundEvent = "item_added") => {
    if (completed) setCompleted(null);
    if (needsExpiredOverride(item, today, expiryBlock)) {
      setApprovalError(null);
      setApprovalKey((key) => key + 1);
      setPendingApproval({ kind: "expired", item });
      return;
    }
    addToCart(item, null, cue);
    setSearch("");
  };

  /** A tap on a product: one variant goes straight in, several open the picker. */
  const handleSelectProduct = (product: IPosProduct) => {
    if (hasChoices(product)) {
      setPickerProduct(product);
      return;
    }
    if (product.variants[0]) handleAddItem(product.variants[0]);
  };

  const handlePickVariant = (item: IPosSellable) => {
    setPickerProduct(null);
    handleAddItem(item);
  };

  const handleScan = (code: string, source: { fromField: boolean }) => {
    if (source.fromField) setSearch("");
    const match = findSellableByCode(products, code);
    if (match) {
      handleAddItem(match, "scan_ok");
      return;
    }
    if (!online) {
      sound.play("scan_unknown");
      toast.error(`${code} isn't in this till's offline catalogue.`);
      return;
    }
    barcodeLookup.mutate(code, {
      onSuccess: ({ variant }) => handleAddItem(variant, "scan_ok"),
      onError: () => {
        sound.play("scan_unknown");
        toast.error(`No product has the barcode ${code}.`);
      },
    });
  };

  useBarcodeScanner(handleScan, { enabled: tillReady && !anyDialogOpen });

  // Discounts.
  const discountTargetInfo: ICartDiscountTarget | null = useMemo(() => {
    if (!discountTarget) return null;
    if (discountTarget.kind === "cart") {
      return {
        label: "Whole sale",
        baseMinor: totals.grossMinor - totals.lineDiscountMinor,
        current: cart.cartDiscount,
      };
    }
    const line = cart.lines.find(
      (candidate) => candidate.lineId === discountTarget.lineId,
    );
    return line
      ? {
          label: line.item.display_name,
          baseMinor: line.item.price_minor * line.quantity,
          current: line.discount,
        }
      : null;
  }, [discountTarget, cart, totals]);

  const discountWouldNeedApproval = (discount: TPosDiscount) => {
    if (!discountTarget) return false;
    const next = cartReducer(cart, discountActionFor(discountTarget, discount));
    return needsDiscountApproval(next, computeCartTotals(next), policy, canApproveCarts);
  };

  const handleApplyDiscount = (discount: TPosDiscount | null) => {
    if (!discountTarget) return;
    const action = discountActionFor(discountTarget, discount);
    const next = cartReducer(cart, action);
    const nextTotals = computeCartTotals(next);
    setDiscountTarget(null);
    if (discount && needsDiscountApproval(next, nextTotals, policy, canApproveCarts)) {
      openApproval({
        kind: "discount",
        action,
        approvedBps: discountBps(nextTotals),
      });
      return;
    }
    dispatch(action);
  };

  // Hold and resume.
  const holdDisabledReason = online
    ? null
    : "Holding a sale needs a connection.";
  const openHold = () => {
    if (cart.lines.length === 0 || holdDisabledReason) return;
    setHoldError(null);
    setMobileCartOpen(false);
    setHoldOpen(true);
  };
  const buildHoldPayload = (reason: string) => {
    const effectiveDeviceId =
      pairedDevice?.device_id ?? "";
    const effectiveBranchId = pairedDevice?.branch_id ?? branch?.id ?? "";
    const cleanReason = reason.trim();
    return {
      ...toHoldRequest(cart, cleanReason, totals, cleanReason),
      reason: cleanReason || undefined,
      label: cleanReason || undefined,
      branch_id: effectiveBranchId,
      device_id: effectiveDeviceId,
      shift_id: policy.shiftsEnabled ? (shift.data?.id ?? null) : null,
      operation_id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : undefined,
    };
  };
  const handleHold = (reason: string) => {
    holdCart.mutate(buildHoldPayload(reason), {
      onSuccess: (held) => {
        dispatch({ type: "clear" });
        setHoldOpen(false);
        const resolvedTitle =
          held?.reason || held?.label || held?.reference || "Held sale";
        toast.success(`Sale held: “${resolvedTitle}”.`);
        focusSearch();
      },
      onError: (error) => setHoldError(describeRequestError(error)),
    });
  };
  useEffect(() => {
    if (cart.lines.length === 0) setReviseOrderId(null);
  }, [cart.lines.length]);
  const handleResumeAwaiting = (orderId: string) => {
    void getOrderRequest(orderId)
      .then((sale) => {
        dispatch({
          type: "replace",
          state: fromHeldCart(
            { ...({} as IPosHeldCart), lines: sale.lines.map((line) => ({ product_id: line.product_id, variant_id: line.variant_id, display_name: line.display_name, quantity: line.quantity, unit_price_minor: line.unit_price_minor })), cart_discount: null },
            sellables,
            newLineId,
          ),
        });
        setReviseOrderId(orderId);
        setCompleted(null);
        toast.success(`Resumed ${sale.order_number}. Add what they need, then send the payment again.`);
      })
      .catch((error) => toast.error(describeRequestError(error)));
  };
  const handleResume = (held: IPosHeldCart) => {
    resumeCart.mutate(held.id, {
      onSuccess: (resumed) => {
        const resolved = {
          ...held,
          ...resumed,
          label:
            resumed?.reason ||
            resumed?.label ||
            held?.reason ||
            held?.label ||
            "Held sale",
        };
        dispatch({
          type: "replace",
          state: fromHeldCart(resolved, sellables, newLineId),
        });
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
    sound.play("keypad");
    setMobileCartOpen(false);
    if (needsDiscountApproval(cart, totals, policy, canApproveCarts)) {
      openApproval({
        kind: "discount",
        action: null,
        approvedBps: discountBps(totals),
      });
      return;
    }
    const showTender = () => {
      setTenderError(null);
      setTenderErrorCode(null);
      setTenderKey((key) => key + 1);
      payStartedAt.current = performance.now();
      setTenderOpen(true);
    };
    if (!serving) {
      showTender();
      return;
    }
    startSessionPayment.mutate(serving.id, {
      onSuccess: () => {
        markStatus("paying");
        showTender();
      },
      onError: (error) =>
        toast.error(
          getErrorCode(error) === "CART_APPROVAL_REQUIRED"
            ? "A pharmacist needs to approve this cart before it can be paid."
            : describeRequestError(error),
        ),
    });
  };

  const finishSale = (sale: IPosSale, pendingSync: boolean) => {
    sound.play("payment_success");
    setCompleted({
      sale,
      pendingSync,
      durationMs: pendingSync ? null : performance.now() - payStartedAt.current,
    });
    setRecentSales((current) => [sale, ...current]);
    // Kept on the till so a refund or reprint can find it offline.
    void saveTillReceipt(sale).catch(() => undefined);
    setTenderOpen(false);
    setPrinterFailure(null);
    setSentMessage(null);
    dispatch({ type: "clear" });
    if (serving) {
      completeSession.mutate({ id: serving.id, orderId: pendingSync ? null : orderIdOf(sale) });
      endServing();
    }
  };

  const queueOffline = (
    request: IPosCheckoutRequest,
    idempotencyKey: string,
  ) => {
    const recordedAt = new Date().toISOString();
    const preview = buildOfflineSale({
      request,
      state: cart,
      totals,
      idempotencyKey,
      meta: {
        business_name: membership?.name ?? "",
        branch_name: branch?.name ?? "",
        cashier_name: cashierName,
      },
      recordedAt,
    });
    const shiftId = request.shift_id ?? null;
    // A sale waits for its offline-opened shift and for any product created offline that it sells.
    const dependencies = [
      ...(isLocalShiftId(shiftId) ? [(shiftId as string).slice(LOCAL_SHIFT_PREFIX.length)] : []),
      ...productCreateDependencies(offlineQueue.entries, cart.lines.map((line) => line.item.product_id)),
    ];
    void offlineQueue.enqueue(
      createOfflineEntry({
        operationId: idempotencyKey,
        request,
        preview,
        queuedAt: recordedAt,
        cashierUserId: profile.data?.id ?? null,
        offlineSession,
        dependsOn: dependencies[0] ?? null,
        waitsFor: dependencies.slice(1),
      }),
    );
    finishSale(preview, true);
  };

  useEffect(() => {
    if (!linkSession || !allLinksPaid) return;
    let active = true;
    void getOrderRequest(orderIdOf(linkSession.order)).then((sale) => {
      if (!active || sale.status !== "completed") return;
      setTenderOpen(false);
      setLinkSession(null);
      finishSale(sale, false);
    });
    return () => {
      active = false;
    };
    // finishSale is recreated every render; the link settling is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkSession, allLinksPaid]);

  const screenOrderId = linkSession?.viaScreen ? orderIdOf(linkSession.order) : null;
  const screenOrder = useOrderQuery(screenOrderId, true);
  useEffect(() => {
    const sale = screenOrder.data;
    if (!screenOrderId || !sale || sale.status !== "completed") return;
    setTenderOpen(false);
    setLinkSession(null);
    finishSale(sale, false);
    // finishSale is recreated every render; the order completing is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenOrder.data, screenOrderId]);

  const handleStopCustomerPayment = () => {
    if (!linkSession?.byCustomer) return;
    cancelLink.mutate(orderIdOf(linkSession.order), {
      onSuccess: (result) => {
        if (result.kind === "completed") {
          setLinkSession(null);
          finishSale(result.sale, false);
          return;
        }
        setLinkSession(null);
        setCustomerAttempt((attempt) => attempt + 1);
        toast.message("Customer payment stopped. You can change the sale now.");
      },
      onError: (error) => toast.error(describeRequestError(error)),
    });
  };
  const stopCustomerPaymentRef = useRef(handleStopCustomerPayment);
  useEffect(() => {
    stopCustomerPaymentRef.current = handleStopCustomerPayment;
  });
  useEffect(() => {
    cartLock.current = linkSession?.byCustomer
      ? () => toast.info("The customer is paying on their screen.", { description: "Stop their payment to change the sale.", action: { label: "Stop payment", onClick: () => stopCustomerPaymentRef.current() } })
      : null;
  }, [linkSession?.byCustomer]);

  const handleCancelLink = () => {
    if (!linkSession) return;
    cancelLink.mutate(orderIdOf(linkSession.order), {
      onSettled: () => {
        setTenderOpen(false);
        setLinkSession(null);
      },
    });
  };

  const [verifyingLinks, setVerifyingLinks] = useState(false);
  const handleVerifyLinks = async () => {
    if (!linkSession) return;
    setVerifyingLinks(true);
    try {
      await Promise.all(linkStatuses.map((query) => query.refetch()));
      const sale = await getOrderRequest(orderIdOf(linkSession.order));
      if (sale.status === "completed") {
        setTenderOpen(false);
        setLinkSession(null);
        finishSale(sale, false);
      } else {
        setTenderError("Not everything is paid yet. Check again once the customers have paid.");
      }
    } catch {
      setTenderError("We couldn't check the payments. Try again.");
    } finally {
      setVerifyingLinks(false);
    }
  };

  const [pendingEntry, setPendingEntry] = useState<IWaitingEntry | null>(null);
  const waitingSessions = useMemo(
    () => (cartSessions.data ?? []).filter((session) => session.id !== serving?.id),
    [cartSessions.data, serving?.id],
  );
  const waitingCount = waitingSessions.filter((session) => session.status === "waiting" || session.status === "paid").length;
  const waitingBusyKey = completeSession.isPending && completeSession.variables
    ? `session:${completeSession.variables.id}`
    : claimSession.isPending
    ? `session:${claimSession.variables}`
    : resumeCart.isPending
      ? `held:${resumeCart.variables}`
      : null;
  const waitingEntries = useMemo<IWaitingEntry[]>(() => {
    const myId = profile.data?.id;
    const sessionEntries = waitingSessions.map<IWaitingEntry>((session) => {
      const mine = session.claimed_by !== null && session.claimed_by === myId;
      const paid = session.status === "paid";
      const beingServed = session.status === "serving" || (session.status === "paying" && session.claimed_by !== null);
      const payingOnline = session.status === "paying" && session.claimed_by === null;
      const origin = session.source === "phone" ? "From their phone" : session.source === "counter_screen" ? "From the counter screen" : null;
      return {
        key: `session:${session.id}`,
        kind: "session",
        title: session.customer_name || session.customer_phone || (session.source === "counter_screen" ? "Counter screen" : "Customer"),
        detail: [session.customer_name ? session.customer_phone : null, origin].filter(Boolean).join(" · "),
        itemCount: session.item_count,
        totalMinor: session.total_minor,
        currency: session.currency,
        createdAt: session.created_at,
        badges: [
          ...(session.needs_pharmacist ? [{ label: session.approved ? "Pharmacist approved" : "Needs pharmacist", tone: session.approved ? ("ok" as const) : ("warn" as const) }] : []),
          ...(beingServed && !mine ? [{ label: "Being served", tone: "info" as const }] : []),
          ...(paid ? [{ label: "Paid - prepare items", tone: "ok" as const }] : []),
          ...(payingOnline ? [{ label: "Paying online", tone: "info" as const }] : []),
        ],
        actionLabel: paid ? "Handed over" : mine ? "Continue serving" : "Serve",
        disabledReason: payingOnline ? "The customer is paying on their phone." : beingServed && !mine ? "A colleague is serving this cart." : null,
        canDismiss: !paid && !payingOnline,
      };
    });
    const heldEntries = (heldCarts.data ?? []).map<IWaitingEntry>((held) => ({
      key: `held:${held.id}`,
      kind: "held",
      title: held.reason || held.label || held.reference || "Held sale",
      detail: "Held sale",
      itemCount: held.item_count,
      totalMinor: held.total_minor,
      currency: displayCurrency ?? "GHS",
      createdAt: held.held_at,
      badges: [{ label: "Held", tone: "info" as const }],
      actionLabel: "Resume",
      disabledReason: null,
      canDismiss: false,
    }));
    return [...sessionEntries, ...heldEntries].sort((a, b) => Date.parse(a.createdAt ?? "") - Date.parse(b.createdAt ?? ""));
  }, [waitingSessions, heldCarts.data, profile.data?.id, displayCurrency]);

  const seenSessionIds = useRef<Set<string> | null>(null);
  useEffect(() => {
    const waiting = (cartSessions.data ?? []).filter((session) => session.status === "waiting" || session.status === "paid");
    if (!cartSessions.data) return;
    if (seenSessionIds.current === null) {
      seenSessionIds.current = new Set(waiting.map((session) => session.id));
      return;
    }
    for (const session of waiting) {
      if (!seenSessionIds.current.has(session.id)) {
        seenSessionIds.current.add(session.id);
        toast.info(session.status === "paid" ? `${session.customer_name || "A customer"} paid online. Prepare their items.` : `${session.customer_name || "A customer"} is waiting to be served`);
      }
    }
  }, [cartSessions.data]);

  const openEntry = async (entry: IWaitingEntry) => {
    if (entry.kind === "held") {
      const held = (heldCarts.data ?? []).find((candidate) => `held:${candidate.id}` === entry.key);
      if (held) handleResume(held);
      setCustomerCartsOpen(false);
      return;
    }
    const entryId = entry.key.slice("session:".length);
    if (entry.actionLabel === "Handed over") {
      try {
        await completeSession.mutateAsync({ id: entryId });
        toast.success("Marked as handed over");
      } catch (error) {
        toast.error(describeRequestError(error));
      }
      return;
    }
    try {
      const session = await claimSession.mutateAsync(entryId);
      beginServing(session);
      setCompleted(null);
      setCustomerCartsOpen(false);
      toast.success(`Serving ${session.customer_name || "this customer"}`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };
  const handleWaitingAct = (entry: IWaitingEntry) => {
    if (entry.actionLabel !== "Handed over" && (cart.lines.length > 0 || serving)) {
      setPendingEntry(entry);
      return;
    }
    void openEntry(entry);
  };
  const switchSale = async () => {
    const entry = pendingEntry;
    if (!entry) return;
    try {
      if (serving) {
        await releaseSession.mutateAsync(serving.id);
        endServing();
        dispatch({ type: "clear" });
      } else {
        await holdCart.mutateAsync(buildHoldPayload("Held to serve the next customer"));
        dispatch({ type: "clear" });
      }
    } catch (error) {
      toast.error(describeRequestError(error));
      return;
    }
    setPendingEntry(null);
    await openEntry(entry);
  };
  const putBackServing = () => {
    if (!serving) return;
    releaseSession.mutate(serving.id, {
      onSuccess: () => {
        endServing();
        dispatch({ type: "clear" });
        toast.success("Put back on the waiting list");
      },
      onError: (error) => toast.error(describeRequestError(error)),
    });
  };
  const handleWaitingDismiss = (entry: IWaitingEntry) => {
    if (entry.kind === "session") {
      cancelSession.mutate(entry.key.slice("session:".length), { onError: (error) => toast.error(describeRequestError(error)) });
    }
  };

  const handleSendLinks = (legs: ICheckoutLinkLeg[], payments: IPosPayment[], opts: { split: boolean }): Promise<boolean> => {
    if (linkSession) {
      return Promise.all(
        legs.map((leg, index) =>
          issueLink.mutateAsync({
            orderId: orderIdOf(linkSession.order),
            sendSmsTo: leg.channel === "sms" ? leg.value : null,
            sendEmailTo: leg.channel === "email" ? leg.value : null,
            amountMinor: leg.amount_minor,
            idempotencyKey: `${orderIdOf(linkSession.order)}-link-${linkSession.links.length + index}`,
          }),
        ),
      )
        .then((links) => {
          setLinkSession((current) =>
            current
              ? {
                  ...current,
                  links: [
                    ...current.links,
                    ...links.map((link, index) => ({ url: link.url, token: link.token, textedTo: legs[index].value || "Customer screen", amountMinor: link.amount_minor })),
                  ],
                }
              : current,
          );
          setTenderError(null);
          return true;
        })
        .catch((error) => {
          setTenderError(describePosError(error));
          return false;
        });
    }
    return new Promise<boolean>((resolve) => {
      handleConfirmPayment(payments, { payByLink: true, legs, split: opts.split, done: resolve });
    });
  };

  const handleTakeBackToTill = () => {
    if (!linkSession) return;
    cancelLink.mutate(orderIdOf(linkSession.order), {
      onSettled: () => {
        setLinkSession(null);
        openTender();
      },
    });
  };

  const handleConfirmPayment = (payment: IPosPayment | IPosPayment[], opts?: { payByLink?: boolean; legs?: ICheckoutLinkLeg[]; split?: boolean; done?: (sent: boolean) => void }) => {
    const payByLink = opts?.payByLink === true;
    const paymentList = Array.isArray(payment) ? payment : [payment];
    const effectiveDeviceId =
      pairedDevice?.device_id ?? "";
    const effectiveBranchId = pairedDevice?.branch_id ?? branch?.id ?? "";
    const request: IPosCheckoutRequest = {
      operation_id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : undefined,
      branch_id: effectiveBranchId,
      device_id: effectiveDeviceId,
      shift_id: policy.shiftsEnabled ? (shift.data?.id ?? null) : null,
      ...(reviseOrderId ? { order_id: reviseOrderId } : {}),
      lines: toLinePayloads(cart),
      cart_discount_minor: totals.cartDiscountMinor,
      discount_override_ticket: cart.discountApproval?.ticket ?? null,
      discount_approved_by: cart.discountApproval?.approvedById ?? null,
      payments: paymentList,
      ...(payByLink ? { pay_by_link: true } : {}),
    };
    const idempotencyKey = attemptKeys.keyFor("checkout", request);
    const queueable = !payByLink && canQueueOffline(paymentList);
    // A product created offline doesn't exist on the server until its create syncs, so its sale queues behind it.
    const sellsLocalProduct =
      productCreateDependencies(offlineQueue.entries, cart.lines.map((line) => line.item.product_id)).length > 0;
    if (!online || (sellsLocalProduct && queueable)) {
      if (!queueable) {
        setTenderError(
          "Card and MoMo prompts need a connection. Take cash or manual MoMo instead.",
        );
        return;
      }
      attemptKeys.settle("checkout", request);
      queueOffline(request, idempotencyKey);
      return;
    }
    setTenderError(null);
    setTenderErrorCode(null);
    checkout.mutate(
      { body: request, idempotencyKey },
      {
        onSuccess: (result) => {
          attemptKeys.settle("checkout", request);
          if (result.kind === "completed") {
            finishSale(result.sale, false);
            return;
          }
          if (result.kind === "link") {
            const legs = opts?.legs ?? [];
            void Promise.all(
              legs.map((leg, index) =>
                issueLink.mutateAsync({
                  orderId: orderIdOf(result.order),
                  sendSmsTo: leg.channel === "sms" ? leg.value : null,
                  sendEmailTo: leg.channel === "email" ? leg.value : null,
                  amountMinor: leg.amount_minor,
                  idempotencyKey: `${idempotencyKey}-link-${index}`,
                }),
              ),
            )
              .then((links) => {
                setReviseOrderId(null);
                const viaScreenOnly = legs.every((leg) => leg.channel === "screen");
                if (!opts?.split && !viaScreenOnly) {
                  setTenderOpen(false);
                  opts?.done?.(true);
                  dispatch({ type: "clear" });
                  toast.success(`Link sent for ${result.order.order_number}. It's waiting for payment, so you can serve the next customer.`);
                  return;
                }
                if (!opts?.split) setTenderOpen(false);
                opts?.done?.(true);
                setLinkSession({
                  order: result.order,
                  viaScreen: legs.every((leg) => leg.channel === "screen"),
                  links: links.map((link, index) => ({
                    url: link.url,
                    token: link.token,
                    textedTo: legs[index].value || "Customer screen",
                    amountMinor: link.amount_minor,
                  })),
                });
              })
              .catch((error) => {
                setTenderError(describePosError(error));
                opts?.done?.(false);
              });
            return;
          }
          setProviderWallet(
            paymentList.find((entry) => entry.wallet_number)?.wallet_number ??
              null,
          );
          setTenderOpen(false);
          pendingPayments.begin(result.order, result.payment);
        },
        onError: (error) => {
          opts?.done?.(false);
          if (getErrorStatus(error) === undefined) {
            if (!queueable) {
              setTenderError(
                "We couldn't confirm the payment with the server. Check your connection and try again.",
              );
              return;
            }
            // No answer at all: keep the sale on the till rather than lose it.
            attemptKeys.settle("checkout", request);
            queueOffline(request, idempotencyKey);
            return;
          }
          setTenderError(describePosError(error));
          setTenderErrorCode(getErrorCode(error) ?? null);
        },
      },
    );
  };

  // With customer self-payment allowed and a customer screen on, Pay puts the payment options on that screen by itself.
  const autoOffered = useRef<string | null>(null);
  const cartSignature = cart.lines.map((line) => `${line.item.variant_id}:${line.quantity}`).join("|");
  useEffect(() => {
    if (!tenderOpen || linkSession || !tillDisplay.connected || !online || !selfCheckoutOn || tenderOptions.blockedBy !== null || cart.lines.length === 0) return;
    if (autoOffered.current === cartSignature) return;
    autoOffered.current = cartSignature;
    setScreenQrHidden(false);
    void handleSendLinks([{ amount_minor: null, channel: "screen", value: "" }], [], { split: false });
    // handleSendLinks is rebuilt every render; opening the payment is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenderOpen, linkSession, tillDisplay.connected, online, selfCheckoutOn, tenderOptions.blockedBy, cartSignature]);

  // Printing.
  const printers = listPrinters(counterStatus);
  const handlePrint = (printerId: string = selectedPrinterId) => {
    const printer =
      printers.find((candidate) => candidate.id === printerId) ?? printers[0];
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
      {
        receipt: completed.sale.receipt_number || completed.sale.id,
        channel,
        recipient,
      },
      {
        onSuccess: () =>
          setSentMessage(
            `Receipt sent by ${channel === "sms" ? "SMS" : channel} to ${recipient}.`,
          ),
        onError: (error) => toast.error(describeRequestError(error)),
      },
    );
  };

  const handleDownloadPdf = async () => {
    if (!completed) return;
    const receiptNumber =
      completed.sale.receipt_number ||
      completed.sale.order_number ||
      formatReferenceCode(completed.sale.id);
    try {
      const blob = await receiptPdf.mutateAsync(
        completed.sale.receipt_number || completed.sale.id,
      );
      downloadReceiptBlob(blob, `receipt-${receiptNumber}.pdf`);
      toast.success(`Receipt ${receiptNumber} PDF downloaded`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  // Returns.
  const refundReceipt = online
    ? (receiptQuery.data ?? null)
    : (recentSales.find((sale) => sale.receipt_number === lookupNumber) ??
      (offlineReceipt?.receipt_number === lookupNumber ? offlineReceipt : null));
  const refundReceiptUnsynced =
    !!refundReceipt &&
    offlineQueue.entries.some((entry) => entry.kind === "sale" && entry.reference === refundReceipt.receipt_number);
  const refundLookupError = online
    ? receiptQuery.isError
      ? describeRequestError(receiptQuery.error)
      : null
    : lookupNumber && !refundReceipt
      ? "Offline, only receipts rung up on this till can be found."
      : refundReceiptUnsynced
        ? "This sale hasn't synced yet. Refund it once it has reached the server."
        : null;
  const assessRefund = (amountMinor: number) =>
    checkRefund({
      online,
      amountMinor,
      isApprover: canApproveCarts,
      policy,
      formatAmount: formatPrice,
    });

  // Pay-ins, payouts and drops need a drawer, an open shift and `pos.cash.move`.
  const canRecordCashMovement = has(DRAWER_SHIFTS_CAPABILITY) && !!shift.data && canMoveCash(authorities);

  const queueCashMovement = (draft: ICashMovementDraft, operationId: string) => {
    const current = shift.data;
    if (!current) return;
    const body = toCashMovementRequest(draft, operationId);
    void offlineQueue
      .enqueue(
        createOutboxEntry({
          operationId,
          kind: "cash_movement",
          payload: { ...body },
          queuedAt: new Date().toISOString(),
          cashierUserId: profile.data?.id ?? null,
          amountMinor: draft.amountMinor,
          reference: describeCashMovement({ type: draft.type, reason: body.reason }),
          shiftId: current.id,
          dependsOn: isLocalShiftId(current.id) ? current.id.slice(LOCAL_SHIFT_PREFIX.length) : null,
        }),
      )
      .then(() => {
        setCashMovementOpen(false);
        toast.success(`${describeCashMovement({ type: draft.type, reason: body.reason })} saved. It syncs when the connection is back.`);
      });
  };

  const handleCashMovement = (draft: ICashMovementDraft) => {
    const current = shift.data;
    if (!current) return;
    setCashMovementError(null);
    const operationId = crypto.randomUUID();
    if (!online || isLocalShiftId(current.id)) {
      queueCashMovement(draft, operationId);
      return;
    }
    const body = toCashMovementRequest(draft, operationId);
    createCashMovement.mutate(
      { shiftId: current.id, body },
      {
        onSuccess: () => {
          setCashMovementOpen(false);
          toast.success(`${describeCashMovement({ type: draft.type, reason: body.reason })} recorded.`);
        },
        onError: (error) => {
          // No answer at all: keep it on the till and let the outbox deliver it (the id makes a replay safe).
          if (getErrorStatus(error) === undefined) {
            queueCashMovement(draft, operationId);
            return;
          }
          setCashMovementError(describeRequestError(error));
        },
      },
    );
  };

  const openRefund = () => {
    if (offlineSession) {
      toast.error(OFFLINE_SIGN_IN_COPY.blocked);
      return;
    }
    setMobileCartOpen(false);
    setLookupNumber("");
    setRefundResult(null);
    setRefundError(null);
    setRefundOpen(true);
  };

  const submitReturn = (
    submission: IRefundSubmission,
    stamp: IPosApprovalStamp | null,
  ) => {
    setRefundError(null);
    if (!refundReceipt) return;
    if (refundReceiptUnsynced) {
      setRefundError("This sale hasn't synced yet. Refund it once it has reached the server.");
      return;
    }
    const items = submission.lines.flatMap((line) => {
      const saleLine = refundReceipt.lines.find(
        (candidate) => candidate.id === line.line_id,
      );
      return saleLine
        ? [{ variant_id: saleLine.variant_id, quantity: line.quantity }]
        : [];
    });
    if (!online) {
      const operationId = crypto.randomUUID();
      void offlineQueue
        .enqueue(
          createOutboxEntry({
            operationId,
            kind: "refund",
            payload: {
              order_id: refundReceipt.id,
              items,
              reason: submission.reason,
              approved_by: stamp?.approvedById ?? null,
            },
            queuedAt: new Date().toISOString(),
            cashierUserId: profile.data?.id ?? null,
            offlineSession,
            amountMinor: submission.amountMinor,
            reference: refundReceipt.receipt_number,
            shiftId: shift.data?.id ?? null,
            dependsOn: isLocalShiftId(shift.data?.id) ? (shift.data?.id ?? "").slice(LOCAL_SHIFT_PREFIX.length) : null,
          }),
        )
        .then(() =>
          setRefundResult({
            refundNumber: `Refund for ${refundReceipt.receipt_number} (waiting to sync)`,
            documentId: null,
            amountMinor: submission.amountMinor,
            approvedBy: stamp?.approvedBy ?? null,
          }),
        );
      return;
    }
    processReturn.mutate(
      {
        order_id: refundReceipt.id,
        items,
        reason: submission.reason,
        approved_by: stamp?.approvedById ?? null,
      },
      {
        onSuccess: (result) =>
          setRefundResult({
            refundNumber:
              result.receipt_number ??
              `Refund for ${refundReceipt.receipt_number}`,
            documentId: result.document_id ?? null,
            amountMinor: result.total_minor,
            approvedBy: stamp?.approvedBy ?? null,
          }),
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
      const expiresOn = pendingApproval.item.batch?.expires_on;
      return {
        title: "Sell an expired item?",
        summary: `${pendingApproval.item.display_name} (batch ${pendingApproval.item.batch?.batch_number ?? "unknown"}) expired on ${formatDateTime(expiresOn ? `${expiresOn}T00:00:00` : null).split(",")[0]}. It's a regulated item: a manager has to approve and record why.`,
        reasonRequired: true,
        reasonSuggestions: EXPIRED_REASONS,
        confirmLabel: "Approve and add",
      };
    }
    if (pendingApproval.kind === "discount") {
      const percent = (pendingApproval.approvedBps / 100).toFixed(
        pendingApproval.approvedBps % 100 === 0 ? 0 : 1,
      );
      return {
        title: `Approve a ${percent}% discount`,
        summary: `Cashiers can discount up to ${policy.cashierDiscountCapPercent}% of a sale. A manager or owner must approve anything above that.`,
        reasonRequired: false,
        confirmLabel: "Approve discount",
      };
    }
    return {
      title: `Approve a ${formatPrice(pendingApproval.submission.amountMinor)} refund`,
      summary: pendingApproval.offline
        ? `This till is offline. Offline refunds are capped at ${formatPrice(policy.offlineRefundCapMinor)} and need a manager's PIN.`
        : `Refunding against ${pendingApproval.submission.receiptNumber}: ${pendingApproval.submission.reason}.`,
      reasonRequired: true,
      reasonSuggestions: [pendingApproval.submission.reason],
      confirmLabel: "Approve refund",
    };
  })();

  const handleApprovalSubmit = ({
    pin,
    reason,
  }: {
    pin: string;
    reason: string;
  }) => {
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
        ? { product_id: current.item.product_id, variant_id: current.item.variant_id, batch: current.item.batch }
        : current.kind === "discount"
          ? {
              discount_bps: current.approvedBps,
              gross_minor: totals.grossMinor,
            }
          : {
              receipt_number: current.submission.receiptNumber,
              amount_minor: current.submission.amountMinor,
            };

    setApprovalError(null);
    approval.mutate(
      {
        action_type: actionType,
        manager_pin: pin,
        reason: reason || null,
        details,
      },
      {
        onSuccess: (approved) => {
          const stamp = toStamp(approved);
          setPendingApproval(null);
          toast.success(`Approved by ${stamp.approvedBy}.`);
          if (current.kind === "expired") {
            addToCart(current.item, stamp);
            setSearch("");
          } else if (current.kind === "discount") {
            if (current.action) dispatch(current.action);
            dispatch({
              type: "approve_discount",
              approval: stamp,
              approvedBps: current.approvedBps,
            });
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
    tillReady && !anyDialogOpen && !completed,
  );

  // Gates.
  if (!signedIn || Boolean(redirectTo) || !tillResolved || !pairedDevice) {
    return <PosGateLoader message="Connecting till session…" />;
  }

  // Suspension gate: suspended businesses cannot trade or open shifts.
  if (membership?.status && membership.status !== "active") {
    return (
      <SellSuspendedGate
        businessName={membership.name ?? "Your business"}
        isOwnerOrManager={canBackOffice}
      />
    );
  }

  // The till belongs to one business: the scope follows it before anything of the till renders.
  if (pairedDevice.business_id !== businessId) {
    return <PosGateLoader message="Loading till registration…" />;
  }

  const resolvedBranchName =
    (pairedDevice.branch_name && !pairedDevice.branch_name.includes("-")
      ? pairedDevice.branch_name
      : null) ??
    branchList.find((b) => b.id === (pairedDevice.branch_id || branch?.id))
      ?.name ??
    branch?.name ??
    "this branch";

  if (gate.kind !== "no-shifts") {
    if (
      gate.kind === "loading" ||
      profile.isPending ||
      branches.isPending ||
      !membership ||
      businessId !== membership.id
    ) {
      return (
        <PosGateLoader
          title={pairedDevice.name}
          message="Checking register shift status…"
        />
      );
    }
    if (gate.kind === "error") {
      return (
        <SellShiftGate
          state="error"
          cashierName={cashierName}
          branchName={resolvedBranchName}
          message={describeRequestError(shift.error)}
          onRetry={() => void shift.refetch()}
          retrying={shift.isFetching}
          canBackOffice={canBackOffice}
        />
      );
    }
    if (gate.kind !== "open") {
      return (
        <SellShiftGate
          state="no-shift"
          cashierName={cashierName}
          branchName={resolvedBranchName}
          canBackOffice={canBackOffice}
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
        const stock = candidate?.item.stock_qty ?? 0;
        if (candidate && candidate.quantity >= stock) {
          sound.play("error");
          toast.warning(
            `Cannot add more than ${stock} in stock for ${candidate.item.display_name}.`,
          );
          return;
        }
        sound.play("keypad");
        dispatch({ type: "increment", lineId });
        setHighlightLineId(lineId);
      }}
      onDecrement={(lineId) => {
        sound.play("keypad");
        dispatch({ type: "decrement", lineId });
      }}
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

  const failure = printerFailure
    ? describePrinterProblem(printerFailure.status)
    : null;

  return (
    <>
      <SellLayout
        topBar={
          <SellTopBar
            businessName={membership?.name ?? "Store"}
            branchName={resolvedBranchName}
            tillName={pairedDevice.name}
            cashierName={cashierName}
            canBackOffice={canBackOffice}
            onLock={handleLockTill}
            sound={sound.settings}
            onSoundMuted={sound.setMuted}
            onSoundVolume={sound.setVolume}
            shiftLabel={
              shift.data
                ? `Shift open since ${formatDateTime(shift.data.opened_at)}`
                : null
            }
            online={online}
            queuedCount={offlineQueue.counts.pending}
            attentionCount={
              offlineQueue.counts.failed + offlineQueue.counts.conflict
            }
            syncing={offlineQueue.syncing}
            heldCount={heldCarts.data?.length ?? 0}
            notifications={notificationFeed.items}
            unreadNotificationsCount={notificationFeed.unreadCount}
            onNotificationClick={notificationFeed.markRead}
            onMarkAllNotificationsRead={notificationFeed.markAllRead}
            onOpenCustomerCarts={() => setCustomerCartsOpen(true)}
            customerCartCount={waitingCount}
            onOpenCustomerScreen={() => setCustomerScreenOpen(true)}
            customerScreenOn={tillDisplay.connected}
            onOpenHeld={() => {
              setMobileCartOpen(false);
              setHeldOpen(true);
            }}
            onOpenRefund={openRefund}
            onOpenCashMovement={
              canRecordCashMovement
                ? () => {
                    setMobileCartOpen(false);
                    setCashMovementError(null);
                    setCashMovementOpen(true);
                  }
                : undefined
            }
            onEndShift={handleEndShift}
          />
        }
        banner={
          <>
          {serving && (
            <ServingBanner
              name={serving.customerName}
              phone={serving.customerPhone}
              source={serving.source}
              needsPharmacist={serving.needsPharmacist}
              approved={serving.approved}
              canApprove={canApproveCarts}
              approving={approveSession.isPending}
              onApprove={() =>
                approveSession.mutate(serving.id, {
                  onSuccess: () => toast.success("Approved"),
                  onError: (error) => toast.error(describeRequestError(error)),
                })
              }
              onPutBack={putBackServing}
            />
          )}
          {tillDisplay.connected && !completed ? (
            <DisplayControlBar
              hasSale={cart.lines.length > 0 || !!linkSession}
              customerPaying={!!linkSession?.byCustomer}
              onStopCustomerPayment={handleStopCustomerPayment}
              selfCheckout={shiftSettings.data?.business_default ? { effective: shiftSettings.data.self_checkout } : null}
              onToggleSelfCheckout={(next) => shift.data?.id && updateShiftSettings.mutate({ shiftId: shift.data.id, selfCheckout: next ? null : false }, { onError: (error) => toast.error(describeRequestError(error)) })}
              online={tillDisplay.online}
              qrActive={!!linkSession}
              qrHidden={screenQrHidden}
              canSend={online && cart.lines.length > 0 && tenderOptions.blockedBy === null}
              blockedReason={!online ? "This needs a connection" : tenderOptions.blockedBy !== null ? "Card and MoMo payments are not switched on for this business" : null}
              busy={checkout.isPending}
              cancelling={cancelLink.isPending}
              onSend={() => {
                setScreenQrHidden(false);
                void handleSendLinks([{ amount_minor: null, channel: "screen", value: "" }], [], { split: false });
              }}
              onTakeBack={handleTakeBackToTill}
              onSendAgain={() => setScreenQrHidden(false)}
              onCancelSale={handleCancelLink}
            />
          ) : !online ? (
            <p
              role="status"
              className="shrink-0 bg-alert-soft px-4 py-2 text-center text-sm font-medium text-alert-ink print:hidden"
            >
              Offline. Keep selling: sales are saved on this till and sync when
              the connection returns. Refunds are paused.
            </p>
          ) : null}
          </>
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
            onAdd={handleSelectProduct}
            isExpired={(item) => needsExpiredOverride(item, today, expiryBlock)}
            searchRef={searchRef}
            loading={catalogue.isPending}
            error={
              // Local data always wins: the banner shows only when the till has nothing to sell from.
              catalogue.isError && products.length === 0 ? describeRequestError(catalogue.error) : null
            }
            onRetry={() => void catalogue.refetch()}
            searching={serverSearch.isFetching}
            cartQuantities={cart.lines.reduce(
              (acc, line) => {
                acc[line.item.product_id] =
                  (acc[line.item.product_id] ?? 0) + line.quantity;
                return acc;
              },
              {} as Record<string, number>,
            )}
          />
        }
        cart={cartPanel}
        mobileCart={
          <CartMobileBar
            totals={totals}
            open={mobileCartOpen}
            onOpenChange={setMobileCartOpen}
            onPay={openTender}
          >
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
                  key={completed.sale.receipt_number || completed.sale.id}
                  sale={completed.sale}
                  phoneRef={phoneRef}
                  onSend={handleSendReceipt}
                  sending={sendReceipt.isPending}
                  sentMessage={sentMessage}
                  canSendFromShikaly={online && !completed.pendingSync}
                  channels={receiptChannels.data ?? []}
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
          capPercent={
            canApproveCarts ? null : policy.cashierDiscountCapPercent
          }
          exceedsCap={discountWouldNeedApproval}
          onCancel={() => setDiscountTarget(null)}
          onApply={handleApplyDiscount}
        />
      )}

      <VariantPicker
        product={pickerProduct}
        cartQuantities={cart.lines.reduce(
          (acc, line) => {
            if (!line.override) acc[line.item.variant_id] = (acc[line.item.variant_id] ?? 0) + line.quantity;
            return acc;
          },
          {} as Record<string, number>,
        )}
        isExpired={(item) => needsExpiredOverride(item, today, expiryBlock)}
        onPick={handlePickVariant}
        onClose={() => setPickerProduct(null)}
      />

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
        error={
          !online
            ? "Held sales need a connection."
            : heldCarts.isError
              ? describeRequestError(heldCarts.error)
              : null
        }
        cartHasItems={cart.lines.length > 0}
        resumingId={
          resumeCart.isPending ? (resumeCart.variables ?? null) : null
        }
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
          providerBlock={tenderOptions.blockedBy}
          readinessHint={
            isIntegratedNotReady(tenderErrorCode ?? undefined)
              ? { canManagePayouts: canManagePayouts(access.authorities) }
              : null
          }
          onCancel={() => {
            if (!linkSession) {
              setTenderOpen(false);
              if (serving) takeBackSessionPayment.mutate(serving.id, { onSuccess: () => markStatus("serving") });
              return;
            }
            toast.info("Sale kept waiting for payment. It finishes when the customer pays.");
            setTenderOpen(false);
            setLinkSession(null);
            dispatch({ type: "clear" });
            if (serving) {
              completeSession.mutate({ id: serving.id, orderId: orderIdOf(linkSession.order) });
              endServing();
            }
          }}
          onConfirm={handleConfirmPayment}
          onSendLinks={handleSendLinks}
          screenAvailable={tillDisplay.connected}
          screenShowing={!!linkSession?.viaScreen && !screenQrHidden}
          onSetupScreen={() => {
            setTenderOpen(false);
            setCustomerScreenOpen(true);
          }}
          sentLinks={(linkSession?.links ?? []).map((link, index) => ({
            amountMinor: link.amountMinor,
            sentTo: link.textedTo,
            status: linkStates[index] ?? "open",
          }))}
          onVerifyLinks={() => void handleVerifyLinks()}
          verifyingLinks={verifyingLinks}
        />
      )}

      {linkSession && !linkSession.viaScreen && !tenderOpen && (
        <CheckoutLinkDialog
          links={linkSession.links.map((link, index) => ({
            url: link.url,
            amountLabel: formatPrice(link.amountMinor),
            feeLabel: customerFeeBp > 0 ? formatPrice(platformFeeMinor(link.amountMinor, customerFeeBp)) : null,
            sentTo: link.textedTo,
            status: linkStates[index] ?? "open",
          }))}
          cancelling={cancelLink.isPending}
          onCancel={handleCancelLink}
          onClose={() => setLinkSession(null)}
        />
      )}

      <WaitingListDialog
        open={customerCartsOpen}
        entries={waitingEntries}
        busyKey={waitingBusyKey}
        shopUrl={membership?.business_code && typeof window !== "undefined" ? `${window.location.origin}/shop/${encodeURIComponent(membership.business_code)}` : null}
        onAct={handleWaitingAct}
        onDismiss={handleWaitingDismiss}
        onClose={() => setCustomerCartsOpen(false)}
      />

      <ConfirmDialog
        open={pendingEntry !== null}
        onOpenChange={(next) => !next && setPendingEntry(null)}
        title={serving ? "Put this customer back first?" : "Hold your current sale first?"}
        description={
          serving
            ? "You are serving a customer. Their cart goes back on the waiting list with everything in it, then you start with the next one."
            : "Your current sale is held, with everything in it, so you can pick it up again from the waiting list."
        }
        confirmLabel={serving ? "Put back and continue" : "Hold and continue"}
        cancelLabel="Stay here"
        onConfirm={() => void switchSale()}
        isPending={holdCart.isPending || releaseSession.isPending}
      />

      <CustomerScreenDialog
        open={customerScreenOpen}
        code={tillDisplay.code}
        paired={tillDisplay.paired}
        online={tillDisplay.online}
        pendingLabel={tillDisplay.pending?.label ?? null}
        screens={tillDisplay.screens}
        canRemember={canPair}
        busy={tillDisplay.busy}
        error={tillDisplay.error}
        displayUrl={typeof window === "undefined" ? "/display" : `${window.location.origin}/display`}
        onOpenHere={tillDisplay.openHere}
        onConnect={(screenId) => void tillDisplay.connect(screenId)}
        onDecide={(allow) => void tillDisplay.decide(allow)}
        onRemember={(name) => void tillDisplay.remember(name)}
        onForget={(screenId) => void tillDisplay.forget(screenId)}
        onDisconnect={() => void tillDisplay.stop()}
        selfCheckout={shiftSettings.data ? { effective: shiftSettings.data.self_checkout, businessDefault: shiftSettings.data.business_default, overridden: shiftSettings.data.self_checkout_override !== null } : null}
        onSelfCheckout={(next) => shift.data?.id && updateShiftSettings.mutate({ shiftId: shift.data.id, selfCheckout: next }, { onError: (error) => toast.error(describeRequestError(error)) })}
        onClose={() => setCustomerScreenOpen(false)}
      />

      <PendingPaymentDialog
        state={pendingPayments.state}
        secondsLeft={pendingPayments.secondsLeft}
        walletNumber={providerWallet}
        socketConnected={pendingPayments.socketConnected}
        refreshing={pendingPayments.refreshing}
        cancelling={pendingPayments.cancelling}
        cancelError={pendingPayments.cancelError}
        onCancel={pendingPayments.cancel}
        onTryAnotherTender={() => {
          pendingPayments.dismiss();
          openTender();
        }}
        onBackToCart={pendingPayments.dismiss}
      />

      {cashMovementOpen && (
        <CashMovementDialog
          open
          onOpenChange={setCashMovementOpen}
          onSubmit={handleCashMovement}
          pending={createCashMovement.isPending}
          offline={!online}
          error={cashMovementError}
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

      <PushPrompt />

      <AwaitingPaymentsTray shiftId={policy.shiftsEnabled ? shift.data?.id : null} onResume={handleResumeAwaiting} />

      <ManualClaimDialog orderId={screenOrderId} currency={displayCurrency ?? "GHS"} enabled={screenOrderId !== null} />

      <ConfirmDialog
        open={showEndShiftConfirm}
        onOpenChange={setShowEndShiftConfirm}
        title="End shift & close register?"
        description={
          <>
            {cart.lines.length > 0
              ? `You have ${cart.lines.length} ${cart.lines.length === 1 ? "item" : "items"} in your active cart. You can hold this sale first, or proceed to leave the till and count the cash drawer.`
              : "This will take you to the blind cash count to verify your drawer float and close your shift."}
            <StuckPaymentsList shiftId={shift.data?.id} enabled={showEndShiftConfirm} />
          </>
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
