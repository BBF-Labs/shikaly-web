import { CircleAlert, CircleCheck, Download, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PayCard } from "@/components/pay";
import type { IPublicDocument } from "@/interface";
import type { TDocumentDownloadState } from "@/hooks/use-public-document";

export interface PublicDocumentViewProps {
  document: IPublicDocument;
  downloadState: TDocumentDownloadState;
  onDownload: () => void;
}

const KIND_LABELS: Record<string, string> = {
  receipt: "Receipt",
  refund_receipt: "Refund receipt",
  invoice: "Invoice",
};

export function PublicDocumentView({ document, downloadState, onDownload }: PublicDocumentViewProps) {
  const label = KIND_LABELS[document.kind] ?? document.kind.replace(/_/g, " ");
  const paid = document.payment.status === "paid";
  const total = document.totals.total;
  const money = (value: string) => `${document.currency ?? ""} ${value}`.trim();

  return (
    <PayCard>
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="grid size-14 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
          {paid ? <CircleCheck className="size-7 text-ember" aria-hidden="true" /> : <CircleAlert className="size-7 text-ember" aria-hidden="true" />}
        </span>
        <h1 className="text-xl font-extrabold">{paid ? "Payment received" : `${label} ready`}</h1>
        <p className="min-w-0 max-w-full truncate text-sm text-stone">
          {label} {document.formatted_number} from {document.business.name ?? "the store"}
        </p>
        {total && <p className="min-w-0 max-w-full truncate font-display text-3xl font-extrabold tabular-nums">{money(total)}</p>}
      </div>

      {document.lines.length > 0 && (
        <ul className="divide-y divide-border rounded-[12px] border-[1.5px] border-border bg-white px-3 dark:bg-card">
          {document.lines.map((line, index) => (
            <li key={`${line.name}-${index}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0 flex-1 truncate">
                {line.qty} × {line.name}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{money(line.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      {document.payment.method && (
        <p className="text-sm text-stone">
          Paid by <span className="font-semibold capitalize text-charcoal dark:text-foreground">{document.payment.method.replace(/_/g, " ")}</span>
        </p>
      )}

      <Button type="button" variant="forest" className="h-12 w-full rounded-[12px]" onClick={onDownload} disabled={downloadState === "preparing"}>
        {downloadState === "preparing" ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download aria-hidden="true" />}
        {downloadState === "preparing" ? "Preparing your PDF…" : `Download ${label.toLowerCase()} (PDF)`}
      </Button>
      {downloadState === "failed" && (
        <p role="alert" className="text-sm text-stone">
          The PDF is taking longer than usual. Please try again in a moment.
        </p>
      )}

      {(document.business.phone || document.business.address) && (
        <p className="text-xs text-stone">
          {[document.business.address, document.business.phone].filter(Boolean).join(" · ")}
        </p>
      )}
    </PayCard>
  );
}
