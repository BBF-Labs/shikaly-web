import type { IPosSale } from "@/interface";

/**
 * Digital receipts for customers who'd rather not take paper, and for solo / social-media sellers
 * (§21.1): a WhatsApp or SMS message with the receipt link, built as `wa.me` / `sms:` links so it
 * works from the seller's own phone with no gateway.
 */

const GHANA_DIAL_CODE = "233";
const WHATSAPP_BASE_URL = "https://wa.me";

/**
 * A phone number as international digits (no `+`): Ghana's local `0XX XXX XXXX` becomes
 * `233XXXXXXXXX`. Null unless it looks like a real number.
 */
export function normalizePhone(value: string): string | null {
  const digits = value.replace(/[^\d+]/g, "");
  let national = digits.startsWith("+") ? digits.slice(1) : digits;
  if (national.startsWith("00")) national = national.slice(2);
  if (/^0\d{9}$/.test(national)) national = `${GHANA_DIAL_CODE}${national.slice(1)}`;
  if (/^\d{9}$/.test(national)) national = `${GHANA_DIAL_CODE}${national}`;
  return /^\d{11,15}$/.test(national) ? national : null;
}

/** The message a customer receives with their receipt. */
export function receiptMessage(
  sale: Pick<IPosSale, "business_name" | "receipt_number" | "total_minor" | "receipt_url">,
  formatAmount: (minor: number) => string,
): string {
  const link = sale.receipt_url ? ` View it here: ${sale.receipt_url}` : "";
  return `Thank you for shopping at ${sale.business_name}. Receipt ${sale.receipt_number}, total ${formatAmount(sale.total_minor)}.${link}`;
}

/** `https://wa.me/<number>?text=…`; without a number WhatsApp asks who to send it to. */
export function whatsAppLink(phone: string | null, text: string): string {
  const path = phone ? `/${phone}` : "/";
  return `${WHATSAPP_BASE_URL}${path}?text=${encodeURIComponent(text)}`;
}

/** `sms:+<number>?body=…` (the `?body=` form iOS and Android both read). */
export function smsLink(phone: string | null, text: string): string {
  return `sms:${phone ? `+${phone}` : ""}?body=${encodeURIComponent(text)}`;
}
