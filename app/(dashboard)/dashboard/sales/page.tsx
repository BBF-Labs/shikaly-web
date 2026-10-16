"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { SalesHistoryView } from "@/components/dashboard";
import { ROUTES } from "@/lib";

export default function SalesPage() {
  const router = useRouter();

  return (
    <SalesHistoryView
      onNewSale={() => router.push(ROUTES.POS)}
      onResendReceipt={(receiptNumber) => {
        toast.success(`Receipt link for ${receiptNumber} sent on WhatsApp & SMS`);
      }}
      onResumeHeldCart={() => {
        router.push(ROUTES.POS);
      }}
    />
  );
}
