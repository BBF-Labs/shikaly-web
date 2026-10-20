"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";

import { PayLinkView, PayLoading, PayUnavailable } from "@/components/pay";
import { usePayActions } from "@/hooks/use-pay-actions";

function PayLink({ token }: { token: string }) {
  const pay = usePayActions(token);

  if (pay.loading) return <PayLoading />;
  if (pay.unavailable || !pay.link || !pay.lines || !pay.status || !pay.statusCopy) return <PayUnavailable />;

  return (
    <PayLinkView
      link={pay.link}
      lines={pay.lines}
      status={pay.status}
      statusCopy={pay.statusCopy}
      flow={pay.flow}
      channels={pay.channels}
      error={pay.error}
      secondsLeft={pay.secondsLeft}
      returnLabel={pay.returnLabel}
      onSubmit={pay.submit}
      onReopenPopup={pay.reopenPopup}
      onChangeMethod={pay.changeMethod}
      onLeave={pay.leaveNow}
    />
  );
}

export default function PayLinkPage() {
  const params = useParams<{ token: string }>();
  return (
    <Suspense fallback={<PayLoading />}>
      <PayLink token={params.token} />
    </Suspense>
  );
}
