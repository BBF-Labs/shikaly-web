"use client";

import { ChevronLeft, ChevronRight, FileCheck2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { IAuditCategory, IAuditEntry } from "@/interface";
import {
  AUDIT_ALL_CATEGORIES,
  auditActorName,
  auditActorRole,
  auditEntrySummary,
  auditTargetLabel,
  buildAuditDiff,
  formatDayISO,
} from "@/lib";
import { formatDateTime } from "@/lib/utils";

export interface AuditLogPanelProps {
  entries: IAuditEntry[];
  categories: IAuditCategory[];
  category: string;
  range?: DateRangeValue;
  page: number;
  pageCount: number;
  total: number;
  isLoading?: boolean;
  onCategoryChange: (category: string) => void;
  onRangeChange: (range: DateRangeValue | undefined) => void;
  onPageChange: (page: number) => void;
}

export function AuditLogPanel({
  entries,
  categories,
  category,
  range,
  page,
  pageCount,
  total,
  isLoading = false,
  onCategoryChange,
  onRangeChange,
  onPageChange,
}: AuditLogPanelProps) {
  const [selected, setSelected] = useState<IAuditEntry | null>(null);
  const categoryItems = [
    { value: AUDIT_ALL_CATEGORIES, label: "All activity" },
    ...categories.map((item) => ({ value: item.code, label: item.label })),
  ];
  const diff = selected ? buildAuditDiff(selected.before, selected.after) : [];

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
      <div>
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
          <FileCheck2 className="size-4 text-forest" />
          <span>Activity log</span>
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-charcoal-muted">
          A permanent record of sales, refunds, stock changes, staff and settings updates. Entries can never be edited or removed.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <Select
            value={category}
            items={categoryItems}
            onValueChange={(value) => onCategoryChange(value ?? AUDIT_ALL_CATEGORIES)}
          >
            <SelectTrigger size="sm" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categoryItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DatePicker
            mode="range"
            size="sm"
            value={range}
            maxDate={formatDayISO(new Date())}
            placeholder="Any date"
            onChange={(value) => onRangeChange(typeof value === "object" ? value : undefined)}
          />
        </div>
      </div>

      <Card className="overflow-hidden border-stone/20 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-charcoal/10 bg-sand/50 text-[0.6875rem] font-bold uppercase tracking-wider text-charcoal-muted">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">What happened</th>
                <th className="px-5 py-3">Who</th>
                <th className="px-5 py-3">About</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/5">
              {entries.length > 0 ? (
                entries.map((entry) => (
                  <tr
                    key={entry.id || entry.seq}
                    className="cursor-pointer transition-colors hover:bg-sand/20"
                    onClick={() => setSelected(entry)}
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-charcoal-muted">
                      {formatDateTime(entry.server_time) || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-charcoal">
                      <Button type="button" variant="link" size="sm" className="h-auto p-0 text-left text-xs font-semibold text-charcoal" onClick={() => setSelected(entry)}>
                        {auditEntrySummary(entry)}
                      </Button>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-charcoal">
                      <div className="font-semibold">{auditActorName(entry)}</div>
                      <div className="text-[0.6875rem] text-charcoal-muted">{auditActorRole(entry)}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-charcoal-muted">{auditTargetLabel(entry)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-xs text-charcoal-muted">
                    {isLoading ? "Loading activity..." : "No activity matches these filters yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-charcoal/10 px-5 py-3 text-xs text-charcoal-muted">
          <span>
            {total} {total === 1 ? "entry" : "entries"} · Page {page} of {Math.max(pageCount, 1)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= pageCount}
              onClick={() => onPageChange(page + 1)}
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{auditEntrySummary(selected)}</DialogTitle>
                <DialogDescription>
                  {auditActorName(selected)} · {formatDateTime(selected.server_time)}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                {selected.branch_name && <AuditFact label="Branch" value={selected.branch_name} />}
                {selected.device_name && <AuditFact label="Till" value={selected.device_name} />}
                <AuditFact label="About" value={auditTargetLabel(selected)} />
                {selected.reason && <AuditFact label="Reason" value={selected.reason} />}
                {selected.offline && <AuditFact label="Recorded" value="While offline" />}
              </dl>
              <div className="overflow-hidden rounded-xl border-[1.5px] border-border">
                {diff.length > 0 ? (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-sand/50 text-[0.6875rem] font-bold uppercase tracking-wider text-charcoal-muted">
                      <tr>
                        <th className="px-3 py-2">Detail</th>
                        <th className="px-3 py-2">Before</th>
                        <th className="px-3 py-2">After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-charcoal/5">
                      {diff.map((row) => (
                        <tr key={row.key}>
                          <td className="px-3 py-2 font-semibold text-charcoal">{row.label}</td>
                          <td className="px-3 py-2 text-charcoal-muted">{row.before}</td>
                          <td className="px-3 py-2 text-charcoal">{row.after}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="px-3 py-4 text-center text-xs text-charcoal-muted">No before and after details were recorded.</p>
                )}
              </div>
              <details className="text-xs text-charcoal-muted">
                <summary className="cursor-pointer font-semibold text-charcoal">Technical details</summary>
                <dl className="mt-2 flex flex-col gap-2">
                  <AuditFact label="Entry number" value={`#${selected.seq}`} />
                  {selected.request_id && <AuditFact label="Request reference" value={selected.request_id} mono />}
                  <AuditFact label="Seal (hash)" value={selected.hash} mono />
                </dl>
              </details>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AuditFact({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[0.6875rem] font-bold uppercase tracking-wider text-charcoal-muted">{label}</dt>
      <dd className={mono ? "mt-0.5 break-all font-mono text-[0.6875rem] text-charcoal" : "mt-0.5 text-charcoal"}>{value}</dd>
    </div>
  );
}
