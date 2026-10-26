"use client";

import { Download, FileCheck2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { DatePicker, type DateRangeValue } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  onExport?: () => void;
  isExporting?: boolean;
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
  onExport,
  isExporting = false,
}: AuditLogPanelProps) {
  const [selected, setSelected] = useState<IAuditEntry | null>(null);
  const categoryItems = [
    { value: AUDIT_ALL_CATEGORIES, label: "All activity" },
    ...categories.map((item) => ({ value: item.code, label: item.label })),
  ];
  const diff = selected ? buildAuditDiff(selected.before, selected.after) : [];

  const columns = useMemo<ColumnDef<IAuditEntry>[]>(
    () => [
      {
        id: "time",
        header: "Time",
        accessorKey: "server_time",
        sortable: true,
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-[0.9375rem] text-(--lp-muted)">
            {formatDateTime(row.server_time) || "—"}
          </span>
        ),
      },
      {
        id: "summary",
        header: "What happened",
        cell: ({ row }) => (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto whitespace-normal p-0 text-left text-[0.9375rem] font-medium text-(--lp-ink) hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              setSelected(row);
            }}
          >
            {auditEntrySummary(row)}
          </Button>
        ),
      },
      {
        id: "who",
        header: "Who",
        cell: ({ row }) => (
          <div>
            <div className="text-[0.9375rem] font-medium">{auditActorName(row)}</div>
            <div className="text-sm text-(--lp-muted)">{auditActorRole(row)}</div>
          </div>
        ),
      },
      {
        id: "about",
        header: "About",
        cell: ({ row }) => (
          <span className="text-[0.9375rem] text-(--lp-muted)">{auditTargetLabel(row)}</span>
        ),
      },
    ],
    [],
  );

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">Activity log</h2>
          <p className="mt-1 max-w-prose text-[0.9375rem] text-(--lp-muted)">
            Sales, refunds, stock changes, staff and settings updates. Entries can&apos;t be edited
            or removed.
          </p>
        </div>
        {onExport && (
          <Button
            type="button"
            variant="outline"
            onClick={onExport}
            disabled={isExporting}
            className="h-10 gap-2 px-4 text-sm"
          >
            <Download className="size-4" aria-hidden="true" />
            {isExporting ? "Exporting…" : "Export"}
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-56">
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
        </div>
        <div className="w-full sm:w-64">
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

      <DataTable<IAuditEntry>
        columns={columns}
        data={entries}
        isLoading={isLoading}
        currentPage={page}
        pageSize={20}
        totalItems={total}
        onPageChange={onPageChange}
        onRowClick={(row) => setSelected(row)}
        emptyTitle="No activity found"
        emptyDescription="No activity matches your current filters or date range yet."
        emptyIcon={<FileCheck2 />}
      />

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
              <dl className="grid grid-cols-2 gap-3 text-[0.9375rem]">
                {selected.branch_name && <AuditFact label="Branch" value={selected.branch_name} />}
                {selected.device_name && <AuditFact label="Till" value={selected.device_name} />}
                <AuditFact label="About" value={auditTargetLabel(selected)} />
                {selected.reason && <AuditFact label="Reason" value={selected.reason} />}
                {selected.offline && <AuditFact label="Recorded" value="While offline" />}
              </dl>
              <div className="overflow-hidden rounded-[1.25rem] border-0">
                {diff.length > 0 ? (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-(--lp-surface) text-[0.6875rem] font-semibold text-(--lp-ink)">
                      <tr>
                        <th className="px-3 py-2">Detail</th>
                        <th className="px-3 py-2">Before</th>
                        <th className="px-3 py-2">After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-charcoal/5">
                      {diff.map((row) => (
                        <tr key={row.key}>
                          <td className="px-3 py-2 font-semibold text-(--lp-ink)">{row.label}</td>
                          <td className="px-3 py-2 text-(--lp-ink)">{row.before}</td>
                          <td className="px-3 py-2 text-(--lp-ink)">{row.after}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="px-3 py-4 text-center text-sm text-(--lp-ink)">
                    No before and after details were recorded.
                  </p>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function AuditFact({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-sm text-(--lp-muted)">{label}</dt>
      <dd
        className={
          mono
            ? "mt-0.5 break-all font-mono text-[0.6875rem] text-(--lp-ink)"
            : "mt-0.5 text-(--lp-ink)"
        }
      >
        {value}
      </dd>
    </div>
  );
}
