import { CircleAlert, CircleCheck, Clock, ExternalLink, LoaderCircle } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
import type { IPayCheckoutRequest, IPayLink, TPayChannel, TPayLinkStatus } from "@/interface";
import { formatCountdown, formatMoney, PAY_ROUTE, type IPayAmountLines, type IPayStatusCopy, type TPayFlowState } from "@/lib";

import { PayChannelForm } from "./pay-channel-form";
import { PaymentSuccess } from "./payment-success";
import { PayFooter } from "./pay-shell";

export interface PayLinkViewProps {
  link: IPayLink;
  lines: IPayAmountLines;
  status: TPayLinkStatus;
  statusCopy: IPayStatusCopy;
  flow: TPayFlowState;
  channels: TPayChannel[];
  error: string | null;
  secondsLeft: number;
  returnLabel: string;
  onSubmit: (request: IPayCheckoutRequest) => void;
  onReopenPopup: () => void;
  onChangeMethod: () => void;
  onLeave: () => void;
}

function StatusIcon({ tone }: { tone: IPayStatusCopy["tone"] }) {
  const Icon = tone === "success" ? CircleCheck : tone === "pending" ? LoaderCircle : tone === "warning" ? Clock : CircleAlert;
  return (
    <span className="grid size-14 place-items-center rounded-[1rem] border-0 bg-card">
      <Icon
        className={tone === "pending" ? "size-7 animate-spin text-ember motion-reduce:animate-none" : "size-7 text-ember"}
        aria-hidden="true"
      />
    </span>
  );
}

function Summary({ link, lines, expires }: Pick<PayLinkViewProps, "link" | "lines"> & { expires: string | null }) {
  const initial = (link.store_name.trim()[0] ?? "S").toUpperCase();
  return (
    <section aria-label="Order summary" className="flex min-w-0 flex-col justify-center gap-6 bg-(--lp-surface) p-6 sm:p-8 lg:border-r-[1.5px] lg:border-border lg:p-10">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-[1rem] border-0 bg-card font-display text-xl font-semibold">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-(--lp-muted)">You are paying</p>
          <h1 className="truncate text-xl font-semibold">{link.store_name}</h1>
        </div>
      </div>

      <div className="min-w-0 rounded-[1rem] border-0 bg-(--lp-ember) px-5 py-5 text-(--lp-ember-ink)">
        <p className="text-sm opacity-80">{lines.fee ? "Total to pay" : "Amount due"}</p>
        <p className="mt-1 block min-w-0 max-w-full truncate font-display text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">{lines.total}</p>
      </div>

      {link.items && link.items.length > 0 && (
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-xs font-semibold text-(--lp-muted)">Your order</p>
          <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
            {link.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex items-center justify-between gap-3 rounded-[1rem] border-0 bg-card px-3 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-semibold tabular-nums">{item.quantity}×</span> {item.name}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{formatMoney(item.total_minor, link.currency)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <dl className="flex flex-col gap-2.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-(--lp-muted)">Order</dt>
          <dd className="font-semibold">{link.order_ref}</dd>
        </div>
        {lines.fee && (
          <>
            <div className="flex justify-between gap-3">
              <dt className="text-(--lp-muted)">Order amount</dt>
              <dd className="min-w-0 truncate font-semibold tabular-nums">{lines.amount}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-(--lp-muted)">Payment fee</dt>
              <dd className="min-w-0 truncate font-semibold tabular-nums">{lines.fee}</dd>
            </div>
          </>
        )}
        {expires && (
          <div className="flex justify-between gap-3">
            <dt className="text-(--lp-muted)">Link valid until</dt>
            <dd className="font-semibold">{expires}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

function StatusBody({ copy, children }: { copy: IPayStatusCopy; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <StatusIcon tone={copy.tone} />
      <div className="space-y-1.5" aria-live="polite">
        <h2 className="text-lg font-semibold">{copy.heading}</h2>
        <p className="text-sm text-(--lp-muted)">{copy.message}</p>
      </div>
      {children}
    </div>
  );
}

export function PayLinkView(props: PayLinkViewProps) {
  const { link, lines, status, statusCopy, flow, channels, error, secondsLeft, returnLabel } = props;
  const settled = status === "paid" || status === "failed" || status === "expired";
  const awaiting = flow.phase === "popup" || flow.phase === "momo" || flow.phase === "confirming" || status === "pending";

  return (
    <div className="flex flex-1 flex-col gap-5">
    <div className="grid w-full flex-1 overflow-hidden rounded-[1.25rem] border-0 bg-card lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <Summary
        link={link}
        lines={lines}
        expires={link.expires_at ? new Date(link.expires_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null}
      />
      <section aria-label="Payment" className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">

      {status === "paid" && (
        <PaymentSuccess message={`${link.store_name} has your payment of ${lines.total}. You can close this page.`}>
          {link.receipt_url ? (
            <ButtonLink href={link.receipt_url} variant="forest" className="h-12 w-full rounded-[1rem]">
              Download receipt
            </ButtonLink>
          ) : (
            <p className="text-sm text-(--lp-muted)">Preparing your receipt…</p>
          )}
          <Button type="button" variant="outline" onClick={props.onLeave} className="h-12 w-full rounded-[1rem]">
            Done
          </Button>
        </PaymentSuccess>
      )}

      {(status === "failed" || status === "expired") && (
        <StatusBody copy={statusCopy}>
          <ButtonLink href={PAY_ROUTE} variant="outline" className="h-12 w-full rounded-[1rem]">
            Look up another order
          </ButtonLink>
        </StatusBody>
      )}

      {!settled && flow.phase === "redirecting" && (
        <StatusBody copy={{ heading: "Taking you to your payment page", message: "Hold on a moment.", tone: "pending" }} />
      )}

      {!settled && flow.phase === "momo" && (
        <StatusBody copy={{ heading: "Check your phone", message: "Enter your mobile money PIN to approve the payment. This page updates by itself once it goes through.", tone: "pending" }}>
          <Button type="button" variant="ghost" onClick={props.onChangeMethod} className="h-11 w-full rounded-[1rem]">
            Use a different way to pay
          </Button>
        </StatusBody>
      )}

      {!settled && flow.phase === "popup" && (
        <StatusBody copy={{ heading: "Complete your payment", message: "Finish paying in the secure payment window.", tone: "pending" }}>
          {error && <p className="text-sm font-medium text-alert-ink">{error}</p>}
          <Button type="button" variant="outline" onClick={props.onReopenPopup} className="h-12 w-full rounded-[1rem]">
            <ExternalLink className="size-4" aria-hidden="true" />
            Open the payment window
          </Button>
          <Button type="button" variant="ghost" onClick={props.onChangeMethod} className="h-11 w-full rounded-[1rem]">
            Use a different way to pay
          </Button>
        </StatusBody>
      )}

      {!settled && (flow.phase === "confirming" || (status === "pending" && flow.phase === "idle")) && (
        <StatusBody copy={statusCopy} />
      )}

      {!settled && !awaiting && flow.phase !== "redirecting" && (
        <PayChannelForm
          channels={channels}
          submitting={flow.phase === "submitting"}
          error={error}
          payLabel={`Pay ${lines.total}`}
          onSubmit={props.onSubmit}
        />
      )}
      </section>
    </div>
    <PayFooter />
    </div>
  );
}
