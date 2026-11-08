"use client";

import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useMemo, useState } from "react";

import { ChartCard, RankedBars, StatTile, type RankedBarRow } from "@/components/charts";
import type { IFeedbackReport, IFeedbackSettings } from "@/interface";
import { cn } from "@/lib/utils";

import { PillTabs } from "./pill-tabs";

type TDays = 7 | 30 | 90;

const PAGE_SIZE = 6;

export interface FeedbackViewProps {
  report: IFeedbackReport | undefined;
  loading: boolean;
  days: TDays;
  settings: IFeedbackSettings | undefined;
  canEditSettings: boolean;
  savingSettings: boolean;
  onDays: (days: TDays) => void;
  onSettings: (settings: IFeedbackSettings) => void;
}

const POSITIVE_TAGS: Record<string, string> = { fast: "Fast", friendly: "Friendly", clean: "Clean", helpful: "Helpful" };
const NEGATIVE_TAGS: Record<string, string> = { slow: "Slow", long_wait: "Long wait", wrong_change: "Wrong change", rude: "Rude" };
const TAG_LABELS: Record<string, string> = { ...POSITIVE_TAGS, ...NEGATIVE_TAGS };

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn("size-4", star <= Math.round(value) ? "fill-current" : "opacity-30")} aria-hidden="true" />
      ))}
    </span>
  );
}

function Switch({ label, hint, checked, disabled, onChange }: { label: string; hint: string; checked: boolean; disabled: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex min-h-16 items-center justify-between gap-4 rounded-[1rem] bg-(--lp-bg) px-4 py-3">
      <span className="min-w-0">
        <span className="block text-[0.9375rem] font-semibold">{label}</span>
        <span className="block text-sm text-(--lp-muted)">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-5 shrink-0 cursor-pointer accent-(--lp-ink) disabled:cursor-not-allowed" />
    </label>
  );
}

function tagRows(recent: IFeedbackReport["recent"], names: Record<string, string>): RankedBarRow[] {
  const counts = new Map<string, number>();
  for (const item of recent) for (const tag of item.tags) if (names[tag]) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  const total = [...counts.values()].reduce((sum, value) => sum + value, 0) || 1;
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([tag, value]) => ({ id: tag, label: names[tag], value, share: (value / total) * 100, detail: `${value} ${value === 1 ? "mention" : "mentions"}` }));
}

export function FeedbackView({ report, loading, days, settings, canEditSettings, savingSettings, onDays, onSettings }: FeedbackViewProps) {
  const [page, setPage] = useState(1);
  const overall = report?.overall;
  const total = overall?.count ?? 0;
  const recent = report?.recent ?? [];
  const pageCount = Math.max(1, Math.ceil(recent.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = recent.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const happy = (overall?.distribution["5"] ?? 0) + (overall?.distribution["4"] ?? 0);
  const unhappy = (overall?.distribution["1"] ?? 0) + (overall?.distribution["2"] ?? 0);

  const starRows = useMemo<RankedBarRow[]>(
    () =>
      [5, 4, 3, 2, 1].map((star) => {
        const count = overall?.distribution[String(star)] ?? 0;
        return { id: String(star), label: `${star} ${star === 1 ? "star" : "stars"}`, value: count, share: total > 0 ? (count / total) * 100 : 0, detail: `${count}`, other: star <= 2 };
      }),
    [overall, total],
  );
  const liked = useMemo(() => tagRows(report?.recent ?? [], POSITIVE_TAGS), [report?.recent]);
  const wrong = useMemo(() => tagRows(report?.recent ?? [], NEGATIVE_TAGS), [report?.recent]);
  const staffRows = useMemo<RankedBarRow[]>(
    () =>
      (report?.staff ?? [])
        .filter((person) => person.average !== null)
        .map((person) => ({ id: person.user_id, label: person.name, value: person.average ?? 0, detail: `${person.count} ratings` })),
    [report?.staff],
  );

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.035em]">Customer feedback</h1>
          <p className="text-[0.9375rem] text-(--lp-muted)">What customers say about the service they got.</p>
        </div>
        <PillTabs<`${TDays}`>
          label="Period"
          value={`${days}`}
          onChange={(value) => {
            setPage(1);
            onDays(Number(value) as TDays);
          }}
          options={[
            { value: "7", label: "7 days" },
            { value: "30", label: "30 days" },
            { value: "90", label: "90 days" },
          ]}
        />
      </header>

      {loading ? (
        <p role="status" className="py-16 text-center text-(--lp-muted)">
          Loading feedback…
        </p>
      ) : (
        <>
          <section aria-label="Summary" className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              tone="ember"
              title="Average rating"
              value={
                <span className="flex items-center gap-3">
                  {overall?.average ?? "—"}
                  {overall?.average ? <Stars value={overall.average} /> : null}
                </span>
              }
              note={total > 0 ? `from ${total} ${total === 1 ? "rating" : "ratings"}` : "No ratings in this period"}
            />
            <StatTile tone="green" title="Happy customers" value={total > 0 ? `${Math.round((happy / total) * 100)}%` : "—"} note={total > 0 ? `${happy} gave 4 or 5 stars` : "Nobody has rated yet"} />
            <StatTile tone="mint" title="Ratings" value={total.toLocaleString()} note={`in the last ${days} days`} />
            <StatTile tone="sand" title="Needs attention" value={unhappy.toLocaleString()} note={unhappy === 1 ? "customer gave 1 or 2 stars" : "customers gave 1 or 2 stars"} />
          </section>

          <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
            <ChartCard
              title="How they rated"
              subtitle="Every rating, by stars"
              table={{ columns: ["Stars", "Ratings", "Share"], rows: starRows.map((row) => [row.label, row.detail ?? "0", `${Math.round(row.share ?? 0)}%`]) }}
            >
              <RankedBars rows={starRows} format={(value) => `${value}`} emptyLabel="No ratings in this period yet" />
            </ChartCard>

            <ChartCard
              title={report?.can_see_all ? "By cashier" : "Your rating"}
              subtitle="Average stars. Shown once someone has five ratings."
              table={{ columns: ["Person", "Average", "Ratings"], rows: staffRows.map((row) => [row.label, row.value.toFixed(1), row.detail ?? ""]) }}
            >
              <RankedBars rows={staffRows} format={(value) => value.toFixed(1)} emptyLabel={(report?.staff.length ?? 0) > 0 ? "Not enough ratings yet to show an average" : "No ratings in this period yet"} />
            </ChartCard>
          </div>

          {report?.can_see_all && (liked.length > 0 || wrong.length > 0) && (
            <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
              <ChartCard title="What went well" subtitle="Tags customers picked on recent ratings">
                <RankedBars rows={liked} format={(value) => `${value}`} emptyLabel="No tags yet" />
              </ChartCard>
              <ChartCard title="What went wrong" subtitle="Tags customers picked on recent ratings">
                <RankedBars rows={wrong} format={(value) => `${value}`} emptyLabel="Nothing has gone wrong lately" />
              </ChartCard>
            </div>
          )}

          {report?.can_see_all && report.recent.length > 0 && (
            <section aria-label="Recent feedback" className="flex flex-col gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
              <h2 className="text-lg font-semibold tracking-tight">In their words</h2>
              <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {pageItems.map((item, index) => (
                  <li key={`${item.created_at}-${index}`} className="flex flex-col gap-2 rounded-[1rem] bg-(--lp-bg) p-4">
                    <div className="flex items-center justify-between gap-3">
                      <Stars value={item.rating} className={item.rating >= 4 ? "text-(--lp-ember)" : "text-(--lp-ink)"} />
                      <span className="truncate text-sm text-(--lp-muted)">
                        {item.cashier}
                        {item.created_at ? ` · ${new Date(item.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
                      </span>
                    </div>
                    {item.comment && <p className="text-[0.9375rem]">&ldquo;{item.comment}&rdquo;</p>}
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span key={tag} className="rounded-full bg-(--lp-surface) px-3 py-1 text-sm">
                            {TAG_LABELS[tag] ?? tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {pageCount > 1 && (
                <nav aria-label="Feedback pages" className="flex items-center justify-between gap-3 pt-1">
                  <p className="text-sm text-(--lp-muted)">
                    {(currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, recent.length)} of {recent.length}
                  </p>
                  <div className="flex items-center gap-1">
                    <button type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="grid size-10 cursor-pointer place-items-center rounded-full bg-(--lp-bg) outline-none transition-[transform,opacity] duration-150 active:scale-[0.95] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 disabled:cursor-not-allowed disabled:opacity-40">
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-16 text-center text-sm tabular-nums">
                      {currentPage} / {pageCount}
                    </span>
                    <button type="button" aria-label="Next page" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="grid size-10 cursor-pointer place-items-center rounded-full bg-(--lp-bg) outline-none transition-[transform,opacity] duration-150 active:scale-[0.95] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 disabled:cursor-not-allowed disabled:opacity-40">
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </nav>
              )}
            </section>
          )}
        </>
      )}

      {settings && (
        <section aria-label="Settings" className="flex flex-col gap-2 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
          <h2 className="text-lg font-semibold tracking-tight">Ask for feedback</h2>
          <Switch label="Ask customers to rate" hint="A short rating appears after payment on the customer screen." checked={settings.enabled} disabled={!canEditSettings || savingSettings} onChange={(enabled) => onSettings({ ...settings, enabled })} />
          <Switch label="Show the cashier's first name" hint="Customers see who served them. Off asks a general question." checked={settings.show_cashier_name} disabled={!canEditSettings || savingSettings} onChange={(show_cashier_name) => onSettings({ ...settings, show_cashier_name })} />
          {!canEditSettings && <p className="text-sm text-(--lp-muted)">Only people who manage settings can change these.</p>}
        </section>
      )}
    </div>
  );
}
