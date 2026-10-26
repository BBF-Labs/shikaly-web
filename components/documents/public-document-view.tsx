import { CircleCheck, Download, LoaderCircle, Receipt } from "lucide-react";

import { PayFooter } from "@/components/pay";
import { Button } from "@/components/ui/button";
import type { TDocumentDownloadState } from "@/hooks/use-public-document";
import type { IPublicDocument } from "@/interface";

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

function formatIssued(iso: string | null): string | null {
  return iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : null;
}

export function PublicDocumentView({ document, downloadState, onDownload }: PublicDocumentViewProps) {
  const label = KIND_LABELS[document.kind] ?? document.kind.replace(/_/g, " ");
  const paid = document.payment.status === "paid";
  const total = document.totals.total;
  const subtotal = document.totals.subtotal;
  const money = (value: string) => `${document.currency ?? ""} ${value}`.trim();
  const issued = formatIssued(document.issued_at);
  const businessName = document.business.name ?? "the store";
  const contact = [document.business.address, document.business.phone].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="grid w-full flex-1 overflow-hidden rounded-[1.25rem] border-0 bg-card lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section aria-label="Receipt summary" className="flex min-w-0 flex-col justify-center gap-6 bg-(--lp-surface) p-6 sm:p-8 lg:border-r-[1.5px] lg:border-border lg:p-10">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-[1rem] border-0 bg-card font-display text-xl font-semibold">
              {(businessName.trim()[0] ?? "S").toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-(--lp-muted)">{label} from</p>
              <h1 className="truncate text-xl font-semibold">{businessName}</h1>
            </div>
          </div>

          {total && (
            <div className="min-w-0 rounded-[1rem] border-0 bg-(--lp-ink) px-5 py-5 text-white">
              <p className="flex items-center gap-1.5 text-sm text-white/70">
                {paid && <CircleCheck className="size-4 text-mint" aria-hidden="true" />}
                {paid ? "Paid" : "Amount"}
              </p>
              <p className="mt-1 block min-w-0 max-w-full truncate font-display text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">{money(total)}</p>
            </div>
          )}

          <dl className="flex flex-col gap-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-(--lp-muted)">{label}</dt>
              <dd className="min-w-0 truncate font-semibold">{document.formatted_number}</dd>
            </div>
            {document.order_number && (
              <div className="flex justify-between gap-3">
                <dt className="text-(--lp-muted)">Order</dt>
                <dd className="min-w-0 truncate font-semibold">{document.order_number}</dd>
              </div>
            )}
            {issued && (
              <div className="flex justify-between gap-3">
                <dt className="text-(--lp-muted)">Date</dt>
                <dd className="font-semibold">{issued}</dd>
              </div>
            )}
            {document.payment.method && (
              <div className="flex justify-between gap-3">
                <dt className="text-(--lp-muted)">Paid by</dt>
                <dd className="font-semibold capitalize">{document.payment.method.replace(/_/g, " ")}</dd>
              </div>
            )}
            {document.branch && (
              <div className="flex justify-between gap-3">
                <dt className="text-(--lp-muted)">Branch</dt>
                <dd className="min-w-0 truncate font-semibold">{document.branch}</dd>
              </div>
            )}
          </dl>
        </section>

        <section aria-label="Items" className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">
          <div className="flex items-center gap-2">
            <Receipt className="size-5 text-ember" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Your items</h2>
          </div>

          <ul className="flex max-h-[24rem] flex-col gap-2 overflow-y-auto">
            {document.lines.map((line, index) => (
              <li key={`${line.name}-${index}`} className="flex items-center justify-between gap-3 rounded-[1rem] border-0 bg-card px-3 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-semibold tabular-nums">{line.qty}×</span> {line.name}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{money(line.amount)}</span>
              </li>
            ))}
          </ul>

          <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
            {subtotal && subtotal !== total && (
              <div className="flex justify-between gap-3">
                <dt className="text-(--lp-muted)">Subtotal</dt>
                <dd className="min-w-0 truncate font-semibold tabular-nums">{money(subtotal)}</dd>
              </div>
            )}
            {total && (
              <div className="flex justify-between gap-3 text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="min-w-0 truncate font-semibold tabular-nums">{money(total)}</dd>
              </div>
            )}
          </dl>

          <Button type="button" variant="forest" className="h-12 w-full rounded-[1rem]" onClick={onDownload} disabled={downloadState === "preparing"}>
            {downloadState === "preparing" ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download aria-hidden="true" />}
            {downloadState === "preparing" ? "Preparing your PDF…" : `Download ${label.toLowerCase()} (PDF)`}
          </Button>
          {downloadState === "failed" && (
            <p role="alert" className="text-sm text-(--lp-muted)">
              The PDF is taking longer than usual. Please try again in a moment.
            </p>
          )}

          {(contact || document.business.footer) && (
            <p className="text-xs text-(--lp-muted)">{[document.business.footer, contact].filter(Boolean).join(" · ")}</p>
          )}
        </section>
      </div>
      <PayFooter />
    </div>
  );
}
