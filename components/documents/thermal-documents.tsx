/* eslint-disable @next/next/no-img-element -- the slip is printed as-is; next/image would add wrappers and lazy loading to a print layout. */
import { Fragment } from "react";

import type {
  IThermalAssets,
  IThermalBranch,
  IThermalBusiness,
  IThermalRefundReceipt,
  IThermalSalesReceipt,
  IThermalTaxLine,
  IThermalZReport,
  TPaperWidthMm,
} from "@/interface";

import { THERMAL_DEFAULT_PAPER_WIDTH_MM, thermalCss } from "./thermal-styles";

// Mirrors the backend thermal templates (`documents.thermal_receipt`, `documents.thermal.refund_receipt`,
// `documents.thermal.z_report` and their shared partials) markup for markup.

const WORDMARK_SRC = "/assets/logo/shikaly-landscape-thermal.png";
const MARK_SRC = "/assets/logo/shikaly-icon-thermal.png";

export function ThermalStyles({
  paperWidthMm = THERMAL_DEFAULT_PAPER_WIDTH_MM,
}: {
  paperWidthMm?: TPaperWidthMm;
}) {
  return <style>{thermalCss(paperWidthMm)}</style>;
}

function withCurrency(currencySymbol: string, amount: string): string {
  return currencySymbol ? `${currencySymbol} ${amount}` : amount;
}

function tillLabel(till: string): string {
  const trimmed = till.trim();
  return /^till\b/i.test(trimmed) ? trimmed : `Till: ${trimmed}`;
}

function ThermalHeader({
  business,
  branch,
  assets,
}: {
  business: IThermalBusiness;
  branch?: IThermalBranch;
  assets?: IThermalAssets;
}) {
  const address = branch?.address ?? business.address ?? null;
  const phone = branch?.phone ?? business.phone ?? null;

  return (
    <div className="c">
      <div className="wordmark">
        <img src={WORDMARK_SRC} alt="Shikaly" />
      </div>
      <div className="brand-pill">SHIKALY POS</div>
      {assets?.business_logo ? (
        <div>
          <img className="business-logo" src={assets.business_logo} alt="" />
        </div>
      ) : null}
      <div className="title">{business.name ?? ""}</div>
      {branch?.name ? <div className="subhead b">{branch.name}</div> : null}
      {address ? <div className="subhead">{address}</div> : null}
      {phone ? <div className="subhead">Tel: {phone}</div> : null}
      {business.tin ? <div className="subhead">TIN: {business.tin}</div> : null}
    </div>
  );
}

function ReferenceRows({
  label,
  reference,
  issuedAt,
  compact,
}: {
  label: string;
  reference: string;
  issuedAt: string;
  compact: boolean;
}) {
  if (compact) {
    return (
      <>
        <tr>
          <td colSpan={2}>
            {label}: <span className="b">{reference}</span>
          </td>
        </tr>
        <tr>
          <td colSpan={2}>{issuedAt}</td>
        </tr>
      </>
    );
  }

  return (
    <tr>
      <td>
        {label}: <span className="b">{reference}</span>
      </td>
      <td className="r">{issuedAt}</td>
    </tr>
  );
}

function TaxLines({
  taxLines,
  moneyPrefix = "",
}: {
  taxLines: IThermalTaxLine[];
  moneyPrefix?: string;
}) {
  return (
    <>
      {taxLines.map((taxLine) => (
        <tr key={taxLine.label}>
          <td>{taxLine.label}:</td>
          <td className="r">
            {moneyPrefix}
            {taxLine.amount}
          </td>
        </tr>
      ))}
    </>
  );
}

function Qr({
  assets,
  compliance,
}: {
  assets?: IThermalAssets;
  compliance?: { sdc_id?: string | null };
}) {
  if (!assets?.qr) return null;

  return (
    <div className="qr">
      <img src={assets.qr} alt="QR" />
      <div className="small">Scan to verify digital receipt</div>
      {compliance?.sdc_id ? <div className="small">SDC: {compliance.sdc_id}</div> : null}
    </div>
  );
}

function returnPolicyText(business: IThermalBusiness): string {
  if (business.return_policy) return business.return_policy;
  const days = business.default_return_window_days ?? 0;
  return days > 0
    ? `Goods in original condition with receipt are returnable within ${days} day${days === 1 ? "" : "s"}. Items marked *Non-returnable are final sale.`
    : "Goods in original condition with receipt are returnable. Items marked *Non-returnable are final sale.";
}

function ThermalFooter({
  business,
  showReturnPolicy,
  footerLine,
}: {
  business: IThermalBusiness;
  showReturnPolicy: boolean;
  footerLine?: string;
}) {
  return (
    <div className="footer-note">
      {showReturnPolicy ? (
        <>
          <div className="policy-title">RETURN POLICY</div>
          <div>{returnPolicyText(business)}</div>
        </>
      ) : null}
      <div className="powered">
        {footerLine ?? business.receipt_footer ?? "Thank you for shopping with us!"} · Powered by{" "}
        <img src={MARK_SRC} alt="" /> Shikaly POS
      </div>
    </div>
  );
}

// `documents.thermal_receipt`.
export function ThermalSalesReceipt({
  data,
  paperWidthMm,
}: {
  data: IThermalSalesReceipt;
  paperWidthMm?: TPaperWidthMm;
}) {
  const {
    business,
    branch,
    document,
    cashier,
    till,
    customer,
    lines,
    totals,
    taxLines,
    payment,
    assets,
    compliance,
    currencySymbol,
  } = data;
  const compact = (paperWidthMm ?? data.paperWidthMm) === 58;
  const moneyPrefix = currencySymbol ? `${currencySymbol} ` : "";
  const methodLabel = payment.method_label ?? payment.method ?? null;
  const isCash = payment.method === "cash" || methodLabel === "Cash";

  return (
    <div className="shk-thermal">
      <ThermalHeader business={business} branch={branch} assets={assets} />
      <div className="divider" />
      <table>
        <tbody>
          <ReferenceRows
            label="Receipt #"
            reference={document.reference}
            issuedAt={document.issued_at}
            compact={compact}
          />
          {cashier?.name ? (
            <tr>
              <td colSpan={2}>Cashier: {cashier.name}</td>
            </tr>
          ) : null}
          {till ? (
            <tr>
              <td colSpan={2}>{tillLabel(till)}</td>
            </tr>
          ) : null}
          {customer?.name ? (
            <tr>
              <td colSpan={2}>Customer: {customer.name}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="divider" />
      <table className="items">
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Item</th>
            <th className="col-qty">Qty</th>
            <th className="col-price">Price</th>
            <th className="col-total">Total</th>
          </tr>
        </thead>
        <tbody>
          {lines.length === 0 ? (
            <tr>
              <td colSpan={4} className="c">
                No items
              </td>
            </tr>
          ) : (
            lines.map((line, index) => (
              <Fragment key={`${line.name}-${index}`}>
                <tr>
                  <td colSpan={4} className="item-name">
                    {line.name}
                    {line.non_returnable ? <span className="item-tag">*Non-returnable</span> : null}
                  </td>
                </tr>
                <tr>
                  <td className="item-sku">{line.sku ?? ""}</td>
                  <td className="col-qty">{line.qty}</td>
                  <td className="col-price">{line.unit}</td>
                  <td className="col-total b">{line.amount}</td>
                </tr>
              </Fragment>
            ))
          )}
        </tbody>
      </table>
      <div className="divider" />
      <table className="totals">
        <tbody>
          <tr>
            <td>Subtotal:</td>
            <td className="r">{withCurrency(currencySymbol, totals.subtotal)}</td>
          </tr>
          {totals.discount ? (
            <tr>
              <td>Discount:</td>
              <td className="r">-{withCurrency(currencySymbol, totals.discount)}</td>
            </tr>
          ) : null}
          <TaxLines taxLines={taxLines} moneyPrefix={moneyPrefix} />
          <tr className="grand">
            <td>TOTAL:</td>
            <td className="r">{withCurrency(currencySymbol, totals.total)}</td>
          </tr>
          {methodLabel ? (
            <tr>
              <td>Payment Method:</td>
              <td className="r b">{methodLabel}</td>
            </tr>
          ) : null}
          {payment.tendered ? (
            <tr>
              <td>{isCash ? "Cash Tendered:" : "Paid:"}</td>
              <td className="r b">{withCurrency(currencySymbol, payment.tendered)}</td>
            </tr>
          ) : null}
          {payment.service_fee ? (
            <>
              <tr>
                <td>Service fee:</td>
                <td className="r">{withCurrency(currencySymbol, payment.service_fee)}</td>
              </tr>
              <tr>
                <td>Total charged:</td>
                <td className="r b">{withCurrency(currencySymbol, payment.charged_total ?? "")}</td>
              </tr>
            </>
          ) : null}
          {payment.wallet_masked ? (
            <tr>
              <td>Wallet:</td>
              <td className="r">{payment.wallet_masked}</td>
            </tr>
          ) : null}
          {payment.reference ? (
            <tr>
              <td>Ref:</td>
              <td className="r">{payment.reference}</td>
            </tr>
          ) : null}
          {isCash || (payment.change_due && payment.change_due !== "0.00") ? (
            <tr>
              <td>{compact ? "Change:" : "Balance / Change:"}</td>
              <td className="r b">{withCurrency(currencySymbol, payment.change_due ?? "0.00")}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <Qr assets={assets} compliance={compliance} />
      <ThermalFooter business={business} showReturnPolicy />
    </div>
  );
}

// `documents.thermal.refund_receipt`.
export function ThermalRefundReceipt({
  data,
  paperWidthMm,
}: {
  data: IThermalRefundReceipt;
  paperWidthMm?: TPaperWidthMm;
}) {
  const {
    business,
    branch,
    document,
    refund,
    lines,
    totals,
    cashier,
    till,
    taxLines,
    assets,
    compliance,
    currencySymbol,
  } = data;
  const compact = (paperWidthMm ?? data.paperWidthMm) === 58;
  const moneyPrefix = currencySymbol ? `${currencySymbol} ` : "";

  return (
    <div className="shk-thermal">
      <ThermalHeader business={business} branch={branch} assets={assets} />
      <div className="divider" />
      <div className="doc-title">REFUND RECEIPT</div>
      <div className="divider" />
      <table>
        <tbody>
          <ReferenceRows
            label="Refund #"
            reference={document.reference}
            issuedAt={document.issued_at}
            compact={compact}
          />
          <tr>
            <td colSpan={2}>Original: {refund.original_receipt}</td>
          </tr>
          {cashier?.name ? (
            <tr>
              <td colSpan={2}>Cashier: {cashier.name}</td>
            </tr>
          ) : null}
          {till ? (
            <tr>
              <td colSpan={2}>{tillLabel(till)}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="divider" />
      <table className="items">
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>Returned item</th>
            <th className="col-qty">Qty</th>
            <th className="col-price">Price</th>
            <th className="col-total">Total</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <Fragment key={`${line.name}-${index}`}>
              <tr>
                <td colSpan={4} className="item-name">
                  {line.name}
                </td>
              </tr>
              <tr>
                <td className="item-sku">{line.sku ?? ""}</td>
                <td className="col-qty">{line.qty}</td>
                <td className="col-price">{line.unit ?? ""}</td>
                <td className="col-total b">-{line.amount}</td>
              </tr>
              {line.reason ? (
                <tr>
                  <td colSpan={4} className="item-note">
                    Reason: {line.reason}
                  </td>
                </tr>
              ) : null}
              {line.condition ? (
                <tr>
                  <td colSpan={4} className="item-note">
                    Condition: {line.condition}
                  </td>
                </tr>
              ) : null}
            </Fragment>
          ))}
        </tbody>
      </table>
      <div className="divider" />
      <table className="totals">
        <tbody>
          <tr>
            <td>Goods value:</td>
            <td className="r">{withCurrency(currencySymbol, totals.goods_value)}</td>
          </tr>
          <TaxLines taxLines={taxLines} moneyPrefix={moneyPrefix} />
          <tr className="grand">
            <td>REFUND:</td>
            <td className="r">{withCurrency(currencySymbol, refund.total)}</td>
          </tr>
          <tr>
            <td>Refunded to:</td>
            <td className="r b">{refund.method_label ?? refund.method}</td>
          </tr>
          {refund.store_credit ? (
            <tr>
              <td>Or store credit:</td>
              <td className="r">{withCurrency(currencySymbol, refund.store_credit)}</td>
            </tr>
          ) : null}
          {refund.approved_by ? (
            <tr>
              <td>Approved by:</td>
              <td className="r">{refund.approved_by}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="divider" />
      <table>
        <tbody>
          <tr>
            <td style={{ width: "26mm" }}>Signature:</td>
            <td className="sig" />
          </tr>
        </tbody>
      </table>
      <Qr assets={assets} compliance={compliance} />
      <ThermalFooter
        business={business}
        showReturnPolicy={false}
        footerLine="Keep this slip for your records."
      />
    </div>
  );
}

// `documents.thermal.z_report`.
export function ThermalZReport({ data }: { data: IThermalZReport }) {
  const { business, branch, assets, report, sales, taxLines, taxTotal, payments, drawer } = data;

  return (
    <div className="shk-thermal">
      <ThermalHeader business={business} branch={branch} assets={assets} />
      <div className="divider" />
      <div className="doc-title">Z-REPORT &middot; SHIFT CASH-UP</div>
      <div className="divider" />
      <table>
        <tbody>
          <tr>
            <td>
              Report: <span className="b">{report.number}</span>
            </td>
          </tr>
          <tr>
            <td>
              Shift: {report.shift_id}
              {report.till ? ` · Till ${report.till}` : ""}
            </td>
          </tr>
          <tr>
            <td>Opened: {report.opened_at}</td>
          </tr>
          <tr>
            <td>Closed: {report.closed_at}</td>
          </tr>
          <tr>
            <td>Cashier: {report.cashier}</td>
          </tr>
        </tbody>
      </table>
      <div className="divider" />
      <div className="section">SALES</div>
      <table className="totals">
        <tbody>
          <tr>
            <td>Gross sales:</td>
            <td className="r">{sales.gross}</td>
          </tr>
          <tr>
            <td>Discounts:</td>
            <td className="r">{sales.discounts}</td>
          </tr>
          <tr>
            <td>
              Returns{sales.returns_count !== undefined ? ` (${sales.returns_count})` : ""}:
            </td>
            <td className="r">{sales.returns}</td>
          </tr>
          <tr>
            <td className="b">Net sales:</td>
            <td className="r b">{sales.net}</td>
          </tr>
          <tr>
            <td>Transactions:</td>
            <td className="r">{sales.transactions}</td>
          </tr>
          <tr>
            <td>
              Voids
              {sales.voids_count !== undefined
                ? ` (${sales.voids_count} ${sales.voids_count === 1 ? "item" : "items"})`
                : ""}
              :
            </td>
            <td className="r">{sales.voids}</td>
          </tr>
        </tbody>
      </table>
      <div className="divider" />
      <div className="section">TAX SUMMARY</div>
      <table className="totals">
        <tbody>
          <TaxLines taxLines={taxLines} />
          {taxTotal ? (
            <tr>
              <td className="b">Total tax:</td>
              <td className="r b">{taxTotal}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="divider" />
      <div className="section">PAYMENTS</div>
      <table className="totals">
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.label}>
              <td>{payment.label}:</td>
              <td className="r">{payment.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="divider" />
      <div className="section">CASH DRAWER</div>
      <table className="totals">
        <tbody>
          <tr>
            <td>Opening float:</td>
            <td className="r">{drawer.opening_float}</td>
          </tr>
          <tr>
            <td>+ Cash sales:</td>
            <td className="r">{drawer.cash_sales}</td>
          </tr>
          <tr>
            <td>- Cash refunds:</td>
            <td className="r">{drawer.cash_refunds}</td>
          </tr>
          <tr>
            <td className="b">Expected in drawer:</td>
            <td className="r b">{drawer.expected}</td>
          </tr>
          <tr>
            <td>Counted:</td>
            <td className="r">{drawer.counted}</td>
          </tr>
          <tr className="grand">
            <td>OVER/SHORT:</td>
            <td className="r">{drawer.variance}</td>
          </tr>
        </tbody>
      </table>
      <div className="divider" />
      <table>
        <tbody>
          <tr>
            <td style={{ width: "24mm" }}>Cashier:</td>
            <td className="sig" />
          </tr>
          <tr>
            <td>Manager:</td>
            <td className="sig" />
          </tr>
        </tbody>
      </table>
      <ThermalFooter business={business} showReturnPolicy={false} footerLine="End of shift report" />
    </div>
  );
}
