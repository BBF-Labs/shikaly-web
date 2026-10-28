import type { ReactNode } from "react";

import type {
  IThermalAssets,
  IThermalBusiness,
  IThermalRefundReceipt,
  IThermalSalesReceipt,
  IThermalTaxLine,
  IThermalZReport,
} from "@/interface";

import { THERMAL_CSS } from "./thermal-styles";

export function ThermalStyles() {
  return <style>{THERMAL_CSS}</style>;
}

function Brand() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/assets/logo/shikaly-landscape-mono.png"
      alt="shikaly"
      style={{ height: 9, width: "auto", verticalAlign: "middle" }}
    />
  );
}

function ThermalHeader({
  business,
  branch,
  assets,
}: {
  business: IThermalBusiness;
  branch?: { address?: string | null };
  assets?: IThermalAssets;
}) {
  const address = business.address ?? branch?.address ?? null;

  return (
    <div className="c">
      {assets?.business_logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={assets.business_logo}
          alt="Logo"
          style={{ width: 40, height: 40 }}
        />
      ) : null}
      <div className="name">{business.name ?? ""}</div>
      {address ? <div className="sm">{address}</div> : null}
      {business.phone ? <div className="sm">Tel: {business.phone}</div> : null}
      {business.tin ? <div className="sm">TIN: {business.tin}</div> : null}
    </div>
  );
}

function TaxLines({ taxLines }: { taxLines: IThermalTaxLine[] }) {
  return (
    <>
      {taxLines.map((taxLine) => (
        <tr key={taxLine.label}>
          <td>{taxLine.label}</td>
          <td className="r">{taxLine.amount}</td>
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
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={assets.qr} alt="QR" />
      <div className="sm">Scan to verify / E-VAT</div>
      {compliance?.sdc_id ? (
        <div className="sm">SDC: {compliance.sdc_id}</div>
      ) : null}
    </div>
  );
}

/** `documents.thermal.sales_receipt`. */
export function ThermalSalesReceipt({ data }: { data: IThermalSalesReceipt }) {
  const {
    business,
    branch,
    document,
    cashier,
    till,
    lines,
    totals,
    taxLines,
    payment,
    assets,
    compliance,
  } = data;

  return (
    <div className="shk-thermal rcpt">
      <ThermalHeader business={business} branch={branch} assets={assets} />
      <div className="sep" />
      <div className="sales-title">SALES RECEIPT</div>
      <div className="meta">
        <div>No: {document.reference}</div>
        <div>
          {document.issued_at}
          {till ? ` Till ${till}` : ""}
        </div>
        {cashier?.name ? <div>Cashier: {cashier.name}</div> : null}
        {data.notice ? <div className="b">{data.notice}</div> : null}
      </div>
      <div className="sep" />
      <table>
        <tbody>
          {lines.map((line, index) => (
            <FragmentRows key={`${line.name}-${index}`}>
              <tr>
                <td colSpan={2} className="item-name">
                  {line.name}
                </td>
              </tr>
              <tr>
                <td>
                  {line.qty} x {line.unit}
                </td>
                <td className="r">{line.amount}</td>
              </tr>
            </FragmentRows>
          ))}
        </tbody>
      </table>
      <div className="sep" />
      <table>
        <tbody>
          <tr>
            <td>Subtotal</td>
            <td className="r">{totals.subtotal}</td>
          </tr>
          <TaxLines taxLines={taxLines} />
          <tr className="total">
            <td>TOTAL {data.currencySymbol}</td>
            <td className="r">{totals.total}</td>
          </tr>
        </tbody>
      </table>
      <div className="sep" />
      <table>
        <tbody>
          {payment.service_fee ? (
            <>
              <tr>
                <td>Service fee</td>
                <td className="r">{payment.service_fee}</td>
              </tr>
              <tr>
                <td>Charged</td>
                <td className="r">{payment.charged_total}</td>
              </tr>
            </>
          ) : null}
          <tr>
            <td>Paid: {payment.method ?? ""}</td>
            <td className="r">{payment.tendered ?? totals.total}</td>
          </tr>
          {payment.reference ? (
            <tr>
              <td colSpan={2}>Ref: {payment.reference}</td>
            </tr>
          ) : null}
          {payment.change_due ? (
            <tr>
              <td>Change</td>
              <td className="r">{payment.change_due}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="sep" />
      <Qr assets={assets} compliance={compliance} />
      {assets?.qr ? <div className="sep" /> : null}
      <div className="foot">Thank you!</div>
      <div className="foot">
        Powered by <Brand />
      </div>
    </div>
  );
}

function FragmentRows({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** `documents.thermal.refund_receipt`. */
export function ThermalRefundReceipt({
  data,
}: {
  data: IThermalRefundReceipt;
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
  } = data;

  return (
    <div className="shk-thermal refund">
      <ThermalHeader business={business} branch={branch} assets={assets} />
      <div className="dash" />
      <div className="refund-title">REFUND RECEIPT</div>
      <div className="meta">
        <div>No: {document.reference}</div>
        <div>Original: {refund.original_receipt}</div>
        <div>
          {document.issued_at}
          {till ? ` Till ${till}` : ""}
        </div>
        {cashier?.name ? <div>Cashier: {cashier.name}</div> : null}
      </div>
      <div className="dash" />
      <div className="b">RETURNED ITEMS</div>
      <table>
        <tbody>
          {lines.map((line, index) => (
            <FragmentRows key={`${line.name}-${index}`}>
              <tr className="item-row">
                <td colSpan={2} className="item-name">
                  {line.name}
                </td>
              </tr>
              <tr className="item-row">
                <td>
                  {line.qty}
                  {line.unit ? ` x ${line.unit}` : ""}
                </td>
                <td className="r">-{line.amount}</td>
              </tr>
              {line.reason ? (
                <tr className="note">
                  <td colSpan={2}>Reason: {line.reason}</td>
                </tr>
              ) : null}
              {line.condition ? (
                <tr className="note">
                  <td colSpan={2}>Condition: {line.condition}</td>
                </tr>
              ) : null}
            </FragmentRows>
          ))}
        </tbody>
      </table>
      <div className="dash" />
      <table>
        <tbody>
          <tr>
            <td>Goods value</td>
            <td className="r">{totals.goods_value}</td>
          </tr>
          <TaxLines taxLines={taxLines} />
          <tr className="refund-total">
            <td>REFUND {data.currencySymbol}</td>
            <td className="r">{refund.total}</td>
          </tr>
        </tbody>
      </table>
      <div className="dash" />
      <table>
        <tbody>
          <tr>
            <td>Refunded: {refund.method}</td>
            <td className="r">{refund.total}</td>
          </tr>
          {refund.store_credit ? (
            <tr>
              <td colSpan={2}>(or Store credit: {refund.store_credit})</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="dash" />
      {refund.approved_by ? (
        <div className="block">Approved by: {refund.approved_by}</div>
      ) : null}
      <div className="block">Signature: ___________________</div>
      <Qr assets={assets} compliance={compliance} />
      <div className="c" style={{ marginTop: 14 }}>
        Powered by <Brand />
      </div>
    </div>
  );
}

/** `documents.thermal.z_report`. */
export function ThermalZReport({ data }: { data: IThermalZReport }) {
  const {
    business,
    branch,
    report,
    sales,
    taxLines,
    taxTotal,
    payments,
    drawer,
  } = data;

  return (
    <div className="shk-thermal zrep">
      <div className="c name">{business.name ?? ""}</div>
      {branch?.name ? <div className="c branch">{branch.name}</div> : null}
      <div className="dash" />
      <div className="c title">Z-REPORT &middot; SHIFT CASH-UP</div>
      <div style={{ marginTop: 6 }}>
        <div className="kv">Report: {report.number}</div>
        <div className="kv">
          Shift ID: {report.shift_id}
          {report.till ? ` · Till ${report.till}` : ""}
        </div>
        <div className="kv">Opened: {report.opened_at}</div>
        <div className="kv">Closed: {report.closed_at}</div>
        <div className="kv">Cashier: {report.cashier}</div>
      </div>
      <div className="dash" />
      <div className="sec">SALES</div>
      <table>
        <tbody>
          <tr>
            <td>Gross sales</td>
            <td className="r">{sales.gross}</td>
          </tr>
          <tr>
            <td>Discounts</td>
            <td className="r">{sales.discounts}</td>
          </tr>
          <tr>
            <td>
              Returns{" "}
              {sales.returns_count !== undefined
                ? `(${sales.returns_count}) `
                : ""}
            </td>
            <td className="r">{sales.returns}</td>
          </tr>
          <tr>
            <td className="b">Net sales</td>
            <td className="r b">{sales.net}</td>
          </tr>
          <tr>
            <td>Transactions</td>
            <td className="r">{sales.transactions}</td>
          </tr>
          <tr>
            <td>
              Voids{" "}
              {sales.voids_count !== undefined
                ? `(${sales.voids_count} ${sales.voids_count === 1 ? "item" : "items"}) `
                : ""}
            </td>
            <td className="r">{sales.voids}</td>
          </tr>
        </tbody>
      </table>
      <div className="dash" />
      <div className="sec">TAX SUMMARY</div>
      <table>
        <tbody>
          <TaxLines taxLines={taxLines} />
          {taxTotal ? (
            <tr>
              <td className="b">Total tax</td>
              <td className="r b">{taxTotal}</td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="dash" />
      <div className="sec">PAYMENTS</div>
      <table>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.label}>
              <td>{payment.label}</td>
              <td className="r">{payment.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="dash" />
      <div className="sec">CASH DRAWER</div>
      <table>
        <tbody>
          <tr>
            <td>Opening float</td>
            <td className="r">{drawer.opening_float}</td>
          </tr>
          <tr>
            <td>+ Cash sales</td>
            <td className="r">{drawer.cash_sales}</td>
          </tr>
          <tr>
            <td>- Cash refunds</td>
            <td className="r">{drawer.cash_refunds}</td>
          </tr>
          <tr>
            <td className="b">Expected in drawer</td>
            <td className="r b">{drawer.expected}</td>
          </tr>
          <tr>
            <td>Counted</td>
            <td className="r">{drawer.counted}</td>
          </tr>
          <tr className="grand">
            <td>OVER/SHORT</td>
            <td className="r">{drawer.variance}</td>
          </tr>
        </tbody>
      </table>
      <div className="dash" />
      <table>
        <tbody>
          <tr>
            <td style={{ width: "22mm" }}>Cashier:</td>
            <td className="sig" />
          </tr>
          <tr>
            <td>Manager:</td>
            <td className="sig" />
          </tr>
        </tbody>
      </table>
      <div className="c sm" style={{ marginTop: 10 }}>
        Powered by <Brand />
      </div>
    </div>
  );
}
