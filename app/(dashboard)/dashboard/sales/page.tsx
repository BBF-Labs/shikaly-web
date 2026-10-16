"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { SalesHistoryView } from "@/components/dashboard";
import { ROUTES } from "@/lib";

export default function SalesPage() {
  return (
    <Suspense fallback={null}>
      <SalesPageContent />
    </Suspense>
  );
}

function SalesPageContent() {
  const router = useRouter();

  return (
    <SalesHistoryView
      initialSales={[]}
      heldCarts={[]}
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
