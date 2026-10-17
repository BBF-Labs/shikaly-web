import type { IPosPayment, IPosSale } from "@/interface";
import { cn, formatDateTime, formatGHS } from "@/lib/utils";

/** The element `window.print()` prints; everything else on the page is hidden by the print CSS. */
export const RECEIPT_PRINT_ID = "sell-receipt";

const MOMO_LABELS: Record<NonNullable<IPosPayment["momo_network"]>, string> = {
  mtn: "MTN MoMo",
  telecel: "Telecel Cash",
  at: "AT Money",
  airteltigo: "AT Money",
};

// Prints only the receipt, on an 80 mm roll.
const PRINT_CSS = `
@media print {
  @page {
    size: 80mm auto;
    margin: 0;
  }
  html, body {
    width: 80mm !important;
    min-width: 80mm !important;
    max-width: 80mm !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
  }
  body * {
    visibility: hidden !important;
  }
  #${RECEIPT_PRINT_ID}, #${RECEIPT_PRINT_ID} * {
    visibility: visible !important;
  }
  #${RECEIPT_PRINT_ID} {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 80mm !important;
    max-width: 80mm !important;
    margin: 0 !important;
    padding: 3mm 4mm !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    mask-image: none !important;
    -webkit-mask-image: none !important;
  }
}`;

function paymentLabel(payment: IPosPayment): string {
  if (
    payment.method === "momo" ||
    payment.method === "mobile_money_manual" ||
    payment.method === "paystack_mobile_money"
  ) {
    return payment.momo_network ? MOMO_LABELS[payment.momo_network] : "Mobile money";
  }
  return payment.method === "card" || payment.method === "paystack_card" ? "Card" : "Cash";
}

export interface ReceiptPreviewProps {
  sale: IPosSale;
  /** Rung up offline: the number is temporary until it syncs. */
  pendingSync?: boolean;
  className?: string;
}

function Row({ label, value, strong }: { label: React.ReactNode; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3", strong && "text-[0.9375rem] font-bold")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

/** An 80 mm thermal receipt, on screen and on paper. */
export function ReceiptPreview({ sale, pendingSync, className }: ReceiptPreviewProps) {
  return (
    <>
      <style>{PRINT_CSS}</style>
      <article
        id={RECEIPT_PRINT_ID}
        aria-label={`Receipt ${sale.receipt_number}`}
        className={cn(
          "mx-auto w-full max-w-[20rem] bg-white px-5 py-6 font-mono text-xs leading-relaxed text-charcoal shadow-[0_12px_32px_rgb(29_30_27/0.12)] [mask-image:linear-gradient(to_bottom,black_96%,transparent)] print:shadow-none print:max-w-none print:w-[80mm] print:[mask-image:none]",
          className,
        )}
      >
        <header className="text-center">
          <p className="font-body text-base font-extrabold tracking-tight">{sale.business_name}</p>
          <p>{sale.branch_name}</p>
          <p className="mt-2">{formatDateTime(sale.created_at)}</p>
          <p>
            Receipt <span className="font-bold">{sale.receipt_number}</span>
          </p>
          <p>Served by {sale.cashier_name}</p>
          {pendingSync && <p className="mt-1 font-bold">OFFLINE SALE · SYNCS LATER</p>}
        </header>

        <div className="my-3 border-t border-dashed border-charcoal/40" />

        <ul className="flex flex-col gap-1.5">
          {sale.lines.map((line) => (
            <li key={line.id}>
              <p className="font-semibold">{line.name}</p>
              <Row label={`${line.quantity} × ${formatGHS(line.unit_price_minor)}`} value={formatGHS(line.total_minor)} />
              {line.discount_minor > 0 && <Row label="  Discount" value={`−${formatGHS(line.discount_minor)}`} />}
            </li>
          ))}
        </ul>

        <div className="my-3 border-t border-dashed border-charcoal/40" />

        <div className="flex flex-col gap-0.5">
          <Row label="Subtotal" value={formatGHS(sale.subtotal_minor)} />
          {sale.discount_minor > 0 && <Row label="Discounts" value={`−${formatGHS(sale.discount_minor)}`} />}
          <Row label="TOTAL" value={formatGHS(sale.total_minor)} strong />
          {sale.tax_minor > 0 && <Row label="Incl. VAT & levies" value={formatGHS(sale.tax_minor)} />}
        </div>

        <div className="my-3 border-t border-dashed border-charcoal/40" />

        <div className="flex flex-col gap-0.5">
          {sale.payments.map((payment, index) => (
            <div key={`${payment.method}-${index}`}>
              <Row label={paymentLabel(payment)} value={formatGHS(payment.tendered_minor ?? payment.amount_minor)} />
              {payment.reference && <Row label="  Ref" value={payment.reference} />}
            </div>
          ))}
          {sale.change_minor > 0 && <Row label="Change" value={formatGHS(sale.change_minor)} strong />}
        </div>

        {!!sale.overrides?.length && (
          <>
            <div className="my-3 border-t border-dashed border-charcoal/40" />
            <ul>
              {sale.overrides.map((override, index) => (
                <li key={index}>
                  {override.type === "pos.discount" ? "Discount" : "Expired item"} approved by {override.approved_by}
                </li>
              ))}
            </ul>
          </>
        )}

        <footer className="mt-4 text-center">
          <p className="font-semibold">Thank you. Come again!</p>
          {sale.receipt_url && <p className="mt-1 break-all">{sale.receipt_url}</p>}
          <p className="mt-2 text-[0.625rem] text-stone">Powered by Shikaly</p>
        </footer>
      </article>
    </>
  );
}
