import type {
  IPosPayment,
  IPosSale,
  IShift,
  IShiftSummary,
  IThermalBusiness,
  IThermalRefundReceipt,
  IThermalSalesReceipt,
  IThermalZReport,
  TTenderMethod,
} from "@/interface";

import { formatDateTime, formatReferenceCode } from "./utils";

const MOMO_LABELS: Record<NonNullable<IPosPayment["momo_network"]>, string> = {
  mtn: "MTN MoMo",
  telecel: "Telecel Cash",
  at: "AT Money",
  airteltigo: "AT Money",
};

const TENDER_LABELS: Record<TTenderMethod, string> = {
  cash: "Cash",
  momo: "MoMo",
  card: "Card",
};

export interface ThermalFormat {
  /** Money without the currency symbol, like the backend's pre-formatted strings. */
  formatAmount: (minor: number) => string;
  /** The symbol or code printed after TOTAL. */
  currency: string;
}

export function paymentMethodLabel(payment: IPosPayment): string {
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

export interface ThermalBranchDetails {
  address?: string | null;
  phone?: string | null;
  receiptFooter?: string | null;
}

// A sale (online or offline) as the backend's `documents.thermal_receipt` template data.
export function saleToThermalReceipt(
  sale: IPosSale,
  format: ThermalFormat,
  business: Omit<IThermalBusiness, "name"> = {},
  branch: ThermalBranchDetails = {},
): IThermalSalesReceipt {
  const primary = sale.payments[0];
  const tendered = sale.payments.reduce(
    (sum, payment) => sum + (payment.tendered_minor ?? payment.amount_minor),
    0,
  );

  const customerFee = sale.payment?.fee_bearer === "customer" ? (sale.payment.service_fee_minor ?? 0) : 0;
  const allCash = sale.payments.length > 0 && sale.payments.every((payment) => payment.method === "cash");

  return {
    business: {
      name: sale.business_name,
      ...business,
      receipt_footer: branch.receiptFooter ?? business.receipt_footer ?? null,
    },
    branch: { name: sale.branch_name, address: branch.address ?? null, phone: branch.phone ?? null },
    document: {
      reference:
        sale.receipt_number ||
        sale.order_number ||
        formatReferenceCode(sale.id),
      issued_at: formatDateTime(sale.created_at),
    },
    cashier: { name: sale.cashier_name },
    lines: sale.lines.map((line) => ({
      name: line.display_name,
      sku: line.sku ?? null,
      qty: line.quantity,
      unit: format.formatAmount(line.unit_price_minor),
      amount: format.formatAmount(line.total_minor),
    })),
    totals: {
      subtotal: format.formatAmount(sale.subtotal_minor),
      discount: sale.discount_minor > 0 ? format.formatAmount(sale.discount_minor) : null,
      total: format.formatAmount(sale.total_minor),
    },
    taxLines:
      sale.tax_minor > 0
        ? [
            {
              label: "Incl. VAT & levies",
              amount: format.formatAmount(sale.tax_minor),
            },
          ]
        : [],
    payment: {
      method: allCash ? "cash" : (primary?.method ?? undefined),
      method_label: sale.payments.map(paymentMethodLabel).join(" + "),
      reference: primary?.reference ?? null,
      tendered: format.formatAmount(tendered),
      change_due:
        sale.change_minor > 0 ? format.formatAmount(sale.change_minor) : null,
      service_fee: customerFee > 0 ? format.formatAmount(customerFee) : null,
      charged_total: customerFee > 0 ? format.formatAmount(sale.total_minor + customerFee) : null,
    },
    assets: { qr: null, business_logo: null },
    compliance: {},
    currencySymbol: format.currency,
  };
}

export interface RefundThermalInput {
  sale: Pick<
    IPosSale,
    "business_name" | "branch_name" | "cashier_name" | "receipt_number"
  >;
  refundNumber: string;
  amountMinor: number;
  approvedBy: string | null;
  method: string;
  lines: {
    name: string;
    quantity: number;
    amountMinor: number;
    reason?: string | null;
    condition?: string | null;
  }[];
  issuedAt: string;
}

// A refund as the backend's `documents.thermal.refund_receipt` template data.
export function refundToThermalReceipt(
  input: RefundThermalInput,
  format: ThermalFormat,
): IThermalRefundReceipt {
  return {
    business: { name: input.sale.business_name },
    branch: { name: input.sale.branch_name },
    document: {
      reference: input.refundNumber,
      issued_at: formatDateTime(input.issuedAt),
    },
    refund: {
      original_receipt: input.sale.receipt_number,
      method: input.method,
      approved_by: input.approvedBy,
      total: format.formatAmount(input.amountMinor),
    },
    lines: input.lines.map((line) => ({
      name: line.name,
      qty: line.quantity,
      amount: format.formatAmount(line.amountMinor),
      reason: line.reason ?? null,
      condition: line.condition ?? null,
    })),
    totals: { goods_value: format.formatAmount(input.amountMinor) },
    cashier: { name: input.sale.cashier_name },
    taxLines: [],
    assets: { qr: null, business_logo: null },
    compliance: {},
    currencySymbol: format.currency,
  };
}

// A closed shift as the backend's `documents.thermal.z_report` template data.
export function shiftToThermalZReport(
  input: {
    shift: IShift;
    summary: IShiftSummary;
    businessName: string;
    branchName: string;
    terminalName: string;
    cashierName: string;
  },
  format: ThermalFormat,
): IThermalZReport {
  const { shift, summary } = input;
  const difference = summary.cash_difference_minor;
  const net = summary.gross_sales_minor - summary.refunds_minor;
  const tenders = (["cash", "momo", "card"] as TTenderMethod[]).map(
    (method) =>
      summary.tenders.find((tender) => tender.method === method) ?? {
        method,
        amount_minor: 0,
        count: 0,
      },
  );

  return {
    business: { name: input.businessName },
    branch: { name: input.branchName },
    report: {
      number: formatReferenceCode(shift.id),
      shift_id: formatReferenceCode(shift.id),
      till: input.terminalName,
      opened_at: formatDateTime(shift.opened_at),
      closed_at: formatDateTime(summary.counted_at),
      cashier: input.cashierName,
    },
    sales: {
      gross: format.formatAmount(summary.gross_sales_minor),
      discounts: format.formatAmount(0),
      returns: format.formatAmount(summary.refunds_minor),
      returns_count: summary.refunds_count,
      net: format.formatAmount(net),
      transactions: summary.receipts_count,
      voids: format.formatAmount(0),
    },
    taxLines: [],
    payments: tenders.map((tender) => ({
      label: `${TENDER_LABELS[tender.method]} (${tender.count})`,
      amount: format.formatAmount(tender.amount_minor),
    })),
    drawer: {
      opening_float: format.formatAmount(shift.opening_cash_minor),
      cash_sales: format.formatAmount(summary.cash_sales_minor),
      cash_refunds: format.formatAmount(summary.cash_refunds_minor),
      expected: format.formatAmount(summary.expected_cash_minor),
      counted: format.formatAmount(summary.counted_cash_minor),
      variance: `${difference > 0 ? "+" : difference < 0 ? "-" : ""}${format.formatAmount(Math.abs(difference))}`,
    },
  };
}
