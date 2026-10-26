export const CAPABILITIES = {
  DRAWER_SHIFTS: "drawer_shifts",
  BATCH_EXPIRY: "batch_expiry",
  EXPIRY_BLOCK: "expiry_block",
  PRESCRIPTION_CLASSES: "prescription_classes",
  VARIANTS: "variants",
  SERIAL_NUMBERS: "serial_numbers",
  WEIGHT_UNITS: "weight_units",
  FAST_CASH: "fast_cash",
} as const;

export const CAPABILITY_LABELS: Record<string, string> = {
  batch_expiry: "Batch and expiry tracking",
  expiry_block: "Expired items need a manager override",
  prescription_classes: "Prescription classes on products",
  variants: "Size and colour variants",
  serial_numbers: "Serial number capture",
  weight_units: "Sell by weight and loose units",
  fast_cash: "Fast cash mode",
  messaging_receipts: "WhatsApp and SMS receipt links",
  delivery: "Delivery tracking",
};

export function describeCapabilities(capabilities: string[]): string {
  return capabilities
    .map((key) => CAPABILITY_LABELS[key])
    .filter((label): label is string => Boolean(label))
    .join(". ");
}
