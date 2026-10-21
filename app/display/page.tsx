"use client";

import { CustomerDisplayView } from "@/components/display/customer-display-view";
import { DisplayPairForm } from "@/components/display/display-pair-form";
import { useCustomerDisplay } from "@/hooks/use-customer-display";

export default function CustomerDisplayPage() {
  const display = useCustomerDisplay();

  if (!display.ready) return null;
  if (!display.paired) return <DisplayPairForm pairing={display.pairing} error={display.pairError} onPair={(code) => void display.pair(code)} />;

  return <CustomerDisplayView storeName={display.storeName} state={display.state} />;
}
