"use client";

import { Check, CircleDashed, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";

import { AuthCard, AuthHeading, PillButton } from "@/components/auth";
import { describeSectionProgress, TILL_SECTIONS, type TTillBootstrapProgress, type TTillSectionStatus } from "@/lib";
import { cn } from "@/lib/utils";

export interface TillBootstrapProgressProps {
  businessName: string;
  progress: TTillBootstrapProgress;
  running: boolean;
  onRetry: () => void;
}

const STATUS_LABEL: Record<TTillSectionStatus, string> = {
  waiting: "Waiting",
  loading: "Downloading",
  done: "Saved",
  failed: "Failed",
};

function StatusIcon({ status }: { status: TTillSectionStatus }) {
  if (status === "done") return <Check className="size-5 text-(--lp-green,var(--lp-ink))" aria-hidden="true" />;
  if (status === "loading") return <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />;
  if (status === "failed") return <TriangleAlert className="size-5 text-(--lp-danger)" aria-hidden="true" />;
  return <CircleDashed className="size-5 text-(--lp-muted)" aria-hidden="true" />;
}

/** Step 3 of pairing: one row per bootstrap section, saved to this device as it arrives. */
export function TillBootstrapProgress({ businessName, progress, running, onRetry }: TillBootstrapProgressProps) {
  const failed = TILL_SECTIONS.find(({ section }) => progress[section].status === "failed");
  const listRef = useRef<HTMLUListElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const activeSection = TILL_SECTIONS.find(({ section }) => !["done", "failed"].includes(progress[section].status))?.section ?? failed?.section;

  useEffect(() => {
    const active = activeRef.current;
    const list = listRef.current;
    if (!active || !list) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ top: active.offsetTop - list.offsetTop - Math.max(0, (list.clientHeight - active.clientHeight) / 2), behavior: reducedMotion ? "instant" : "smooth" });
  }, [activeSection]);
  return (
    <AuthCard className="flex flex-col gap-4 py-4 sm:px-6 sm:py-5">
      <AuthHeading
        title="Setting up this till"
        description={`Saving ${businessName}'s data on this device so it can sell offline.`}
        descriptionClassName="max-w-md"
      />
      <div className="relative overflow-hidden rounded-[1rem] bg-(--lp-bg)">
      <ul ref={listRef} className="flex max-h-60 flex-col gap-2 overflow-y-auto overscroll-contain p-2 scroll-smooth" aria-live="polite">
        {TILL_SECTIONS.map((meta) => {
          const row = progress[meta.section];
          return (
            <li
              key={meta.section}
              ref={meta.section === activeSection ? activeRef : undefined}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-full bg-(--lp-surface) px-4 py-2",
                row.status === "failed" && "bg-(--lp-danger)/12",
              )}
            >
              <StatusIcon status={row.status} />
              <span className={cn("flex-1 text-[17px]", row.status === "waiting" && "text-(--lp-muted)")}>
                {describeSectionProgress(meta, row)}
              </span>
              <span className="sr-only">{STATUS_LABEL[row.status]}</span>
              {row.status === "failed" && (
                <span className="max-w-[45%] truncate text-[14px] text-(--lp-danger)" title={row.error ?? undefined}>
                  {row.error}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      </div>
      {failed && !running && (
        <PillButton variant="dark" onClick={onRetry} icon={<RotateCcw />}>
          Retry {failed.label.toLowerCase()}
        </PillButton>
      )}
    </AuthCard>
  );
}
