"use client";

import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { Suspense, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  CameraScanner,
  GenerateBarcodeDialog,
  LabelsWorkspace,
  ScanResultDialog,
  type TLabelFilter,
  type TScanLookupState,
} from "@/components/barcodes";
import { useLabelProductsQuery, useProductByBarcodeQuery, useUpdateProductBarcodeMutation } from "@/hooks/use-barcode-labels";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { ILabelProduct } from "@/interface";
import {
  businessBarcodeKey,
  describeRequestError,
  getErrorStatus,
  getFieldErrors,
  isNotFoundError,
  nextInStoreCodes,
  useScopeStore,
  type TBarcodeFormat,
  type TBarcodeSymbology,
  type TLabelLayoutId,
} from "@/lib";

const FILTERS: TLabelFilter[] = ["all", "missing"];
const LAYOUT_IDS: TLabelLayoutId[] = ["thermal", "a4"];
/** A generated code the backend says is taken is replaced by the next one, this many times. */
const MAX_TAKEN_RETRIES = 3;

/** The backend refused the barcode as already used by another product (422 on `barcode`). */
function isBarcodeTaken(error: unknown): boolean {
  return getErrorStatus(error) === 422 && !!getFieldErrors(error)?.barcode;
}

/** §21.7: barcode generation and label printing. `useQueryState` needs a Suspense boundary. */
export default function LabelsPage() {
  return (
    <Suspense fallback={null}>
      <LabelsDesk />
    </Suspense>
  );
}

function LabelsDesk() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const businessName = businesses.data?.find((business) => business.id === businessId)?.name ?? "Your shop";
  const businessKey = useMemo(() => businessBarcodeKey(businessId), [businessId]);

  const [search, setSearch] = useQueryState("q", parseAsString.withDefault(""));
  const [filter, setFilter] = useQueryState("show", parseAsStringLiteral(FILTERS).withDefault("all"));
  const [layoutId, setLayoutId] = useQueryState("layout", parseAsStringLiteral(LAYOUT_IDS).withDefault("thermal"));
  const [startPosition, setStartPosition] = useState(1);
  const [selection, setSelection] = useState<Record<string, number>>({});

  const products = useLabelProductsQuery();
  const updateBarcode = useUpdateProductBarcodeMutation();
  const productList = useMemo(() => products.data ?? [], [products.data]);
  const taken = useMemo(() => productList.flatMap((product) => (product.barcode ? [product.barcode] : [])), [productList]);

  const select = (ids: string[]) =>
    setSelection((current) => {
      const next = { ...current };
      for (const id of ids) next[id] ??= 1;
      return next;
    });

  const toggleProduct = (productId: string) =>
    setSelection((current) => {
      const next = { ...current };
      if (next[productId] === undefined) next[productId] = 1;
      else delete next[productId];
      return next;
    });

  // --- Generating in-store barcodes -----------------------------------------------------------
  const [generateTargets, setGenerateTargets] = useState<ILabelProduct[]>([]);
  const [symbology, setSymbology] = useState<TBarcodeSymbology>("ean13");
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const previewCodes = useMemo(
    () => nextInStoreCodes({ symbology, businessKey, taken, count: generateTargets.length }),
    [symbology, businessKey, taken, generateTargets.length],
  );

  const openGenerate = (productIds: string[]) => {
    setGenerateError(null);
    setGenerateTargets(productList.filter((product) => productIds.includes(product.id) && !product.barcode));
  };

  const closeGenerate = () => {
    if (!generating) setGenerateTargets([]);
  };

  const confirmGenerate = async () => {
    setGenerating(true);
    setGenerateError(null);
    const used = new Set(taken);
    const savedIds: string[] = [];
    try {
      for (const product of generateTargets) {
        for (let attempt = 0; ; attempt += 1) {
          const [code] = nextInStoreCodes({ symbology, businessKey, taken: used });
          used.add(code);
          try {
            await updateBarcode.mutateAsync({ productId: product.product_id, variantId: product.id, barcode: code });
            savedIds.push(product.id);
            break;
          } catch (error) {
            if (attempt < MAX_TAKEN_RETRIES && isBarcodeTaken(error)) continue;
            throw error;
          }
        }
      }
      select(savedIds);
      toast.success(savedIds.length === 1 ? "Barcode saved." : `${savedIds.length} barcodes saved.`);
      setGenerateTargets([]);
    } catch (error) {
      // Keep only what's still without a code, so a retry never re-codes a saved product.
      select(savedIds);
      setGenerateTargets((current) => current.filter((product) => !savedIds.includes(product.id)));
      setGenerateError(describeRequestError(error));
    } finally {
      setGenerating(false);
    }
  };

  // --- Scanning to look up ----------------------------------------------------------------------
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanned, setScanned] = useState<{ code: string; format: TBarcodeFormat } | null>(null);
  const [attachProductId, setAttachProductId] = useState("");
  const [attachError, setAttachError] = useState<string | null>(null);
  const lookup = useProductByBarcodeQuery(scanned?.code ?? "");
  const attachCandidates = productList.filter((product) => !product.barcode);

  let lookupState: TScanLookupState = "loading";
  if (lookup.data) lookupState = "found";
  else if (lookup.error) lookupState = isNotFoundError(lookup.error) ? "missing" : "error";

  const handleDetected = (code: string, format: TBarcodeFormat) => {
    setScannerOpen(false);
    setAttachError(null);
    const firstSelectedWithout = attachCandidates.find((product) => selection[product.id] !== undefined);
    setAttachProductId(firstSelectedWithout?.id ?? "");
    setScanned({ code, format });
  };

  const scanAgain = () => {
    setScanned(null);
    setScannerOpen(true);
  };

  const attachScanned = () => {
    if (!scanned || !attachProductId) return;
    setAttachError(null);
    const target = attachCandidates.find((product) => product.id === attachProductId);
    if (!target) return;
    updateBarcode.mutate(
      { productId: target.product_id, variantId: target.id, barcode: scanned.code },
      {
        onSuccess: (product) => {
          toast.success(`Barcode attached to ${product.name}.`);
          select([product.id]);
          setScanned(null);
        },
        onError: (error) => setAttachError(describeRequestError(error)),
      },
    );
  };

  const addScannedToLabels = (product: ILabelProduct) => {
    select([product.id]);
    setScanned(null);
    toast.success(`${product.name} added to the labels.`);
  };

  return (
    <>
      <LabelsWorkspace
        businessName={businessName}
        products={products.data}
        loading={products.isPending}
        loadError={products.isError ? describeRequestError(products.error) : null}
        onRetry={() => void products.refetch()}
        search={search}
        onSearchChange={(value) => void setSearch(value)}
        filter={filter}
        onFilterChange={(value) => void setFilter(value)}
        selection={selection}
        onToggleProduct={toggleProduct}
        onCopiesChange={(productId, copies) => setSelection((current) => ({ ...current, [productId]: copies }))}
        onSelectProducts={select}
        onClearSelection={() => setSelection({})}
        layoutId={layoutId}
        onLayoutChange={(value) => void setLayoutId(value)}
        startPosition={startPosition}
        onStartPositionChange={setStartPosition}
        onGenerate={openGenerate}
        onScan={() => setScannerOpen(true)}
        onPrint={() => window.print()}
      />

      <GenerateBarcodeDialog
        open={generateTargets.length > 0}
        products={generateTargets}
        symbology={symbology}
        onSymbologyChange={setSymbology}
        previewCodes={previewCodes}
        pending={generating}
        error={generateError}
        onConfirm={() => void confirmGenerate()}
        onClose={closeGenerate}
      />

      {scannerOpen && <CameraScanner onDetected={handleDetected} onClose={() => setScannerOpen(false)} />}

      <ScanResultDialog
        open={!!scanned}
        code={scanned?.code ?? ""}
        state={lookupState}
        product={lookup.data}
        errorMessage={lookup.error ? describeRequestError(lookup.error) : undefined}
        attachCandidates={attachCandidates}
        attachProductId={attachProductId}
        onAttachProductChange={setAttachProductId}
        onAttach={attachScanned}
        attachPending={updateBarcode.isPending}
        attachError={attachError}
        onAddToLabels={addScannedToLabels}
        onScanAgain={scanAgain}
        onClose={() => setScanned(null)}
      />
    </>
  );
}
