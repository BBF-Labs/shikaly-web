"use client";

import { MessageSquareHeart, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { IFeedbackReport, IFeedbackSettings } from "@/interface";
import { cn } from "@/lib/utils";

export interface FeedbackViewProps {
  report: IFeedbackReport | undefined;
  loading: boolean;
  days: 7 | 30 | 90;
  settings: IFeedbackSettings | undefined;
  canEditSettings: boolean;
  savingSettings: boolean;
  onDays: (days: 7 | 30 | 90) => void;
  onSettings: (settings: IFeedbackSettings) => void;
}

const TAG_LABELS: Record<string, string> = {
  fast: "Fast",
  friendly: "Friendly",
  clean: "Clean",
  helpful: "Helpful",
  slow: "Slow",
  long_wait: "Long wait",
  wrong_change: "Wrong change",
  rude: "Rude",
};

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={cn("size-4", star <= Math.round(value) ? "fill-ember text-ember" : "text-border")} aria-hidden="true" />
      ))}
    </span>
  );
}

function Switch({ label, hint, checked, disabled, onChange }: { label: string; hint: string; checked: boolean; disabled: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
      <span className="min-w-0">
        <span className="block text-sm font-bold">{label}</span>
        <span className="block text-xs text-stone">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-5 shrink-0 accent-[var(--forest)]" />
    </label>
  );
}

export function FeedbackView({ report, loading, days, settings, canEditSettings, savingSettings, onDays, onSettings }: FeedbackViewProps) {
  const overall = report?.overall;
  const total = overall?.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
            <MessageSquareHeart className="size-6 text-ember" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">Customer feedback</h1>
            <p className="text-sm text-stone">What customers say about their service.</p>
          </div>
        </div>
        <div className="flex gap-1 rounded-full bg-sand p-1 dark:bg-muted" role="group" aria-label="Period">
          {([7, 30, 90] as const).map((option) => (
            <button key={option} type="button" aria-pressed={days === option} onClick={() => onDays(option)} className={cn("rounded-full px-4 py-1.5 text-sm font-bold", days === option ? "bg-white shadow-xs dark:bg-card" : "text-stone")}>
              {option} days
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <p role="status" className="py-12 text-center text-stone">
          Loading feedback…
        </p>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-label="Summary">
            <div className="rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 dark:bg-card">
              <p className="text-sm text-stone">Average rating</p>
              <p className="mt-1 font-display text-4xl font-extrabold tabular-nums">{overall?.average ?? "—"}</p>
              {overall?.average ? <Stars value={overall.average} /> : null}
            </div>
            <div className="rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 dark:bg-card">
              <p className="text-sm text-stone">Ratings</p>
              <p className="mt-1 font-display text-4xl font-extrabold tabular-nums">{total}</p>
            </div>
            <div className="flex flex-col gap-1.5 rounded-[1.25rem] border-[1.5px] border-border bg-white p-5 dark:bg-card">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = overall?.distribution[String(star)] ?? 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3 font-bold tabular-nums">{star}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-sand dark:bg-muted">
                      <span className="block h-full rounded-full bg-ember" style={{ width: `${total > 0 ? (count / total) * 100 : 0}%` }} />
                    </span>
                    <span className="w-6 text-right tabular-nums text-stone">{count}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-3" aria-label="By person">
            <h2 className="text-lg font-extrabold">{report?.can_see_all ? "By cashier" : "Your rating"}</h2>
            {report && report.staff.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {report.staff.map((person) => (
                  <li key={person.user_id} className="flex items-center justify-between gap-4 rounded-[12px] border-[1.5px] border-border bg-white px-4 py-3 dark:bg-card">
                    <span className="min-w-0 truncate font-bold">{person.name}</span>
                    <span className="flex shrink-0 items-center gap-3 text-sm">
                      <span className="text-stone tabular-nums">{person.count} ratings</span>
                      {person.average !== null ? (
                        <span className="flex items-center gap-1.5 font-extrabold tabular-nums">
                          {person.average}
                          <Stars value={person.average} />
                        </span>
                      ) : (
                        <span className="rounded-full bg-sand px-3 py-1 text-xs font-bold text-stone dark:bg-muted">Needs 5 ratings</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[12px] border-[1.5px] border-dashed border-border p-6 text-center text-sm text-stone">No ratings in this period yet.</p>
            )}
          </section>

          {report?.can_see_all && report.recent.length > 0 && (
            <section className="flex flex-col gap-3" aria-label="Recent feedback">
              <h2 className="text-lg font-extrabold">Recent feedback</h2>
              <ul className="flex flex-col gap-2">
                {report.recent.map((item, index) => (
                  <li key={`${item.created_at}-${index}`} className="flex flex-col gap-2 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
                    <div className="flex items-center justify-between gap-3">
                      <Stars value={item.rating} />
                      <span className="text-xs text-stone">
                        {item.cashier}
                        {item.created_at ? ` · ${new Date(item.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
                      </span>
                    </div>
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <span key={tag} className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold dark:bg-muted">
                            {TAG_LABELS[tag] ?? tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {item.comment && <p className="text-sm">&ldquo;{item.comment}&rdquo;</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {settings && (
        <section className="flex flex-col gap-3" aria-label="Settings">
          <h2 className="text-lg font-extrabold">Settings</h2>
          <Switch label="Ask customers for feedback" hint="Shows a short rating after payment on the customer screen." checked={settings.enabled} disabled={!canEditSettings || savingSettings} onChange={(enabled) => onSettings({ ...settings, enabled })} />
          <Switch label="Show the cashier's first name" hint="Customers see who served them. Off asks a general question instead." checked={settings.show_cashier_name} disabled={!canEditSettings || savingSettings} onChange={(show_cashier_name) => onSettings({ ...settings, show_cashier_name })} />
          {!canEditSettings && <p className="text-xs text-stone">Only an owner or manager can change these.</p>}
        </section>
      )}
    </div>
  );
}
