import { Check, CircleAlert } from "lucide-react";

import type { IVerificationEvent, TVerificationStatus } from "@/interface";
import { cn, formatDateTime } from "@/lib/utils";

type TStageState = "done" | "current" | "upcoming" | "attention";

interface IStage {
  key: string;
  title: string;
  description: string;
  state: TStageState;
  at: string | null;
}

/** The events since the latest submission, newest of each status. */
function latestRound(events: IVerificationEvent[]): Map<TVerificationStatus, IVerificationEvent> {
  const lastSubmitted = events.map((event) => event.status).lastIndexOf("submitted");
  const round = lastSubmitted === -1 ? events : events.slice(lastSubmitted);
  const byStatus = new Map<TVerificationStatus, IVerificationEvent>();
  for (const event of round) byStatus.set(event.status, event);
  return byStatus;
}

function buildStages(status: TVerificationStatus, events: IVerificationEvent[]): IStage[] {
  const round = latestRound(events);
  const submitted = round.get("submitted");
  const review = round.get("under_review");
  const changes = round.get("needs_changes");
  const approved = round.get("approved");

  const outcome: IStage =
    status === "needs_changes"
      ? {
          key: "outcome",
          title: "Changes requested",
          description: changes?.note ?? "A reviewer asked for a few fixes. Update them and send it back.",
          state: "attention",
          at: changes?.at ?? null,
        }
      : {
          key: "outcome",
          title: "Payouts switched on",
          description: approved?.note ?? "Card and automated MoMo go live, settled to your account.",
          state: status === "approved" ? "done" : "upcoming",
          at: approved?.at ?? null,
        };

  return [
    {
      key: "submitted",
      title: "Details sent",
      description: submitted?.note ?? "Your registration, tax, directors and account details.",
      state: submitted ? "done" : "current",
      at: submitted?.at ?? null,
    },
    {
      key: "review",
      title: "Reviewed by our compliance team",
      description: review?.note ?? "We check your documents with the registries. Usually 1-2 business days.",
      state: review
        ? status === "under_review"
          ? "current"
          : "done"
        : status === "submitted"
          ? "current"
          : "upcoming",
      at: review?.at ?? null,
    },
    outcome,
  ];
}

export interface VerificationTimelineProps {
  status: TVerificationStatus;
  events: IVerificationEvent[];
  className?: string;
}

/** Sent → reviewed → switched on (or changes requested), with when each happened. */
export function VerificationTimeline({ status, events, className }: VerificationTimelineProps) {
  const stages = buildStages(status, events);

  return (
    <ol className={cn("flex flex-col", className)} aria-label="Review progress">
      {stages.map((stage, index) => {
        const last = index === stages.length - 1;
        return (
          <li
            key={stage.key}
            aria-current={stage.state === "current" ? "step" : undefined}
            className="relative flex gap-3.5 pb-5 last:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-8 bottom-0 left-[0.9375rem] w-0.5 rounded-full",
                  stage.state === "done" ? "bg-mint-ink/30" : "bg-charcoal/10",
                )}
              />
            )}
            <StageMark state={stage.state} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
              <p
                className={cn(
                  "text-sm font-semibold",
                  stage.state === "upcoming" ? "text-stone" : "text-charcoal",
                  stage.state === "attention" && "text-alert-ink",
                )}
              >
                {stage.title}
                <span className="sr-only">
                  {stage.state === "done" ? ", done" : stage.state === "current" ? ", in progress" : ""}
                </span>
              </p>
              <p className="text-xs leading-relaxed text-stone">{stage.description}</p>
              {stage.at && <p className="text-xs font-medium text-charcoal/70">{formatDateTime(stage.at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StageMark({ state }: { state: TStageState }) {
  if (state === "done") {
    return (
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink">
        <Check className="size-4" strokeWidth={3} />
      </span>
    );
  }
  if (state === "attention") {
    return (
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-alert-soft text-alert-ink">
        <CircleAlert className="size-4" />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span aria-hidden="true" className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-ember-soft">
        <span className="absolute inset-0 animate-ping rounded-full bg-ember/20 motion-reduce:hidden" />
        <span className="size-2.5 rounded-full bg-ember" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-charcoal/15"
    />
  );
}
