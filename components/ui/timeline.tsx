import * as React from "react";
import { cn, formatDateTime } from "@/lib/utils";
import { TONE_DOT_CLASSES, type SemanticTone } from "@/lib";

/** Backward-compatible alias for shared `SemanticTone`. */
export type TimelineTone = SemanticTone;

/** A single event node along a vertical timeline tree. */
export interface TimelineEvent {
  id: string;
  tone?: TimelineTone;
  title: string;
  details?: React.ReactNode;
  timestamp: string;
}

export interface TimelineProps extends React.ComponentProps<"div"> {
  events: TimelineEvent[];
  emptyMessage?: string;
}

/**
 * Reusable vertical timeline displaying a chronological progression of events
 * with status-colored anchor dots and connecting border lines.
 */
export function Timeline({
  events,
  emptyMessage = "No timeline events recorded.",
  className,
  ...props
}: TimelineProps) {
  if (events.length === 0) {
    return (
      <p className={cn("text-xs text-muted-foreground", className)}>
        {emptyMessage}
      </p>
    );
  }

  return (
    <div
      role="list"
      aria-label="Event timeline"
      className={cn(
        "relative space-y-6 before:absolute before:inset-0 before:left-1.5 before:h-full before:w-0.5 before:bg-border",
        className,
      )}
      {...props}
    >
      {events.map((event) => {
        const tone = event.tone ?? "info";
        return (
          <div
            key={event.id}
            role="listitem"
            className="relative flex items-start gap-3.5 pl-6"
          >
            <div
              aria-hidden="true"
              className={cn(
                "absolute left-0 top-1 size-3.5 rounded-full ring-4 ring-card",
                TONE_DOT_CLASSES[tone],
              )}
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-foreground">
                {event.title}
              </span>
              {event.details && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {event.details}
                </p>
              )}
              <span className="mt-1 text-[11px] text-muted-foreground/80">
                {formatDateTime(event.timestamp)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
