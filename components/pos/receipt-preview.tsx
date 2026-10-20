"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { IPosPayment, IPosSale } from "@/interface";
import { cn, formatDateTime } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export const RECEIPT_PRINT_ID = "sell-receipt";
export const RECEIPT_PRINT_ROOT_CLASS = "shk-receipt-print";
export const RECEIPT_SLIP_CLASS = "shk-receipt-slip";

const MOMO_LABELS: Record<NonNullable<IPosPayment["momo_network"]>, string> = {
  mtn: "MTN MoMo",
  telecel: "Telecel Cash",
  at: "AT Money",
  airteltigo: "AT Money",
};

function printCss(widthMm: number): string {
  return `
@media screen {
  .${RECEIPT_PRINT_ROOT_CLASS} {
    display: none !important;
  }
}
@media print {
  @page {
    margin: 0;
  }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    min-height: 0 !important;
    height: auto !important;
    overflow: visible !important;
    width: ${widthMm}mm !important;
  }
  body > *:not(.${RECEIPT_PRINT_ROOT_CLASS}) {
    display: none !important;
  }
  .${RECEIPT_PRINT_ROOT_CLASS} {
    display: block !important;
    width: ${widthMm}mm !important;
    max-width: ${widthMm}mm !important;
    margin: 0 auto !important;
    padding: 0 !important;
    background: #ffffff !important;
  }
  .${RECEIPT_SLIP_CLASS} {
    width: ${widthMm}mm !important;
    max-width: ${widthMm}mm !important;
    box-sizing: border-box !important;
    margin: 0 auto !important;
    padding: 2.5mm 3.5mm !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
    font-size: ${widthMm === 58 ? "8.5pt" : "9.5pt"} !important;
    line-height: 1.35 !important;
    color: #000000 !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    mask-image: none !important;
    -webkit-mask-image: none !important;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .${RECEIPT_PRINT_ROOT_CLASS} * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}`;
}

function paymentLabel(payment: IPosPayment): string {
  if (
    payment.method === "momo" ||
    payment.method === "mobile_money_manual" ||
    payment.method === "paystack_mobile_money"
  ) {
    return payment.momo_network
      ? MOMO_LABELS[payment.momo_network]
      : "Mobile money";
  }
  return payment.method === "card" || payment.method === "paystack_card"
    ? "Card"
    : "Cash";
}

export interface ReceiptPreviewProps {
  sale: IPosSale;
  pendingSync?: boolean;
  paperWidth?: 80 | 58;
  showPrintPortal?: boolean;
  className?: string;
}

function Row({
  label,
  value,
  strong,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  strong?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex justify-between gap-3",
        strong && "text-[0.9375rem] font-bold",
      )}
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function ReceiptSlipContent({
  sale,
  pendingSync,
  forPrint = false,
}: {
  sale: IPosSale;
  pendingSync?: boolean;
  forPrint?: boolean;
}) {
  const { format: formatPrice, currency: currencySymbol } = useBusinessCurrency();
  const dividerClass = forPrint
    ? "my-2 border-t border-dashed border-black"
    : "my-3 border-t border-dashed border-charcoal/40";

  return (
    <>
      <header className="text-center">
        <p className="font-body text-base font-extrabold tracking-tight">
          {sale.business_name}
        </p>
        <p>{sale.branch_name}</p>
        <div className={dividerClass} />
        <p className="font-extrabold tracking-wide">SALES RECEIPT</p>
        <p className="mt-1.5">
          No: <span className="font-bold">{sale.receipt_number}</span>
        </p>
        <p>{formatDateTime(sale.created_at)}</p>
        <p>Cashier: {sale.cashier_name}</p>
        {pendingSync && (
          <p className="mt-1 font-bold">OFFLINE SALE · SYNCS LATER</p>
        )}
      </header>

      <div className={dividerClass} />

      <ul className="flex flex-col gap-1.5">
        {sale.lines.map((line) => (
          <li key={line.id}>
            <p className="font-semibold">{line.name}</p>
            <Row
              label={`${line.quantity} × ${formatPrice(line.unit_price_minor)}`}
              value={formatPrice(line.total_minor)}
            />
            {line.discount_minor > 0 && (
              <Row
                label="  Discount"
                value={`−${formatPrice(line.discount_minor)}`}
              />
            )}
          </li>
        ))}
      </ul>

      <div className={dividerClass} />

      <div className="flex flex-col gap-0.5">
        <Row label="Subtotal" value={formatPrice(sale.subtotal_minor)} />
        {sale.discount_minor > 0 && (
          <Row
            label="Discounts"
            value={`−${formatPrice(sale.discount_minor)}`}
          />
        )}
        <Row
          label={`TOTAL ${currencySymbol}`}
          value={formatPrice(sale.total_minor)}
          strong
        />
        {sale.tax_minor > 0 && (
          <Row label="Incl. VAT & levies" value={formatPrice(sale.tax_minor)} />
        )}
      </div>

      <div className={dividerClass} />

      <div className="flex flex-col gap-0.5">
        {sale.payments.map((payment, index) => (
          <div key={`${payment.method}-${index}`}>
            <Row
              label={paymentLabel(payment)}
              value={formatPrice(
                payment.tendered_minor ?? payment.amount_minor,
              )}
            />
            {payment.reference && (
              <Row label="  Ref" value={payment.reference} />
            )}
          </div>
        ))}
        {sale.change_minor > 0 && (
          <Row label="Change" value={formatPrice(sale.change_minor)} strong />
        )}
      </div>

      {!!sale.overrides?.length && (
        <>
          <div className={dividerClass} />
          <ul className="flex flex-col gap-0.5">
            {sale.overrides.map((override, index) => (
              <li key={index}>
                {override.type === "pos.discount" ? "Discount" : "Expired item"}{" "}
                approved by {override.approved_by}
              </li>
            ))}
          </ul>
        </>
      )}

      <footer className="mt-4 text-center">
        <p className="font-semibold">Thank you. Come again!</p>
        {sale.receipt_url && (
          <p className="mt-1 break-all">{sale.receipt_url}</p>
        )}
        <p className="mt-2 text-[0.625rem] text-stone">Powered by Shikaly</p>
      </footer>
    </>
  );
}

const PX_PER_MM = 96 / 25.4;
const PAGE_STYLE_ID = "shk-receipt-page-size";

/** Sizes the printed page to the receipt itself so thermal rolls are not fed a full-height page. */
function useReceiptPageHeight(widthMm: number, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const apply = () => {
      const slip = document.querySelector<HTMLElement>(
        `.${RECEIPT_SLIP_CLASS}`,
      );
      const root = slip?.parentElement;
      if (!slip || !root) return;
      const previous = root.getAttribute("style");
      root.style.cssText = `display:block;visibility:hidden;position:absolute;left:-9999px;width:${widthMm}mm`;
      const heightMm =
        Math.ceil(slip.getBoundingClientRect().height / PX_PER_MM) + 4;
      if (previous === null) root.removeAttribute("style");
      else root.setAttribute("style", previous);
      const style =
        document.getElementById(PAGE_STYLE_ID) ??
        document.head.appendChild(document.createElement("style"));
      style.id = PAGE_STYLE_ID;
      style.textContent = `@media print { @page { size: ${widthMm}mm ${heightMm}mm; margin: 0; } html, body { height: ${heightMm}mm !important; } }`;
    };
    const clear = () => document.getElementById(PAGE_STYLE_ID)?.remove();

    window.addEventListener("beforeprint", apply);
    window.addEventListener("afterprint", clear);
    return () => {
      window.removeEventListener("beforeprint", apply);
      window.removeEventListener("afterprint", clear);
      clear();
    };
  }, [widthMm, enabled]);
}

export function ReceiptPreview({
  sale,
  pendingSync,
  paperWidth = 80,
  showPrintPortal = true,
  className,
}: ReceiptPreviewProps) {
  const hydrated = useIsHydrated();
  useReceiptPageHeight(paperWidth, hydrated && showPrintPortal);

  return (
    <>
      <article
        id={RECEIPT_PRINT_ID}
        aria-label={`Receipt ${sale.receipt_number}`}
        className={cn(
          "mx-auto w-full max-w-[20rem] bg-white px-5 py-6 font-mono text-xs leading-relaxed text-charcoal shadow-[0_12px_32px_rgb(29_30_27/0.12)] [mask-image:linear-gradient(to_bottom,black_96%,transparent)] print:hidden",
          className,
        )}
      >
        <ReceiptSlipContent
          sale={sale}
          pendingSync={pendingSync}
          forPrint={false}
        />
      </article>

      {hydrated &&
        showPrintPortal &&
        createPortal(
          <div className={RECEIPT_PRINT_ROOT_CLASS} aria-hidden="true">
            <style>{printCss(paperWidth)}</style>
            <div className={RECEIPT_SLIP_CLASS}>
              <ReceiptSlipContent
                sale={sale}
                pendingSync={pendingSync}
                forPrint={true}
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
