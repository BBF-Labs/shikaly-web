"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import type { IIdentifierTemplate, IIdentifierTemplateInput, IPreviewIdentifierTemplateRequest, TIdentifierType } from "@/interface";

export interface NumberingTemplatesCardProps {
  templates: IIdentifierTemplate[] | undefined;
  canEdit: boolean;
  saving: boolean;
  error: string | null;
  /** Renders a draft template's next value, or the reason it is invalid. */
  onPreview: (body: IPreviewIdentifierTemplateRequest) => Promise<{ preview: string | null; error: string | null }>;
  onSave: (templates: IIdentifierTemplateInput[]) => void;
}

const TYPE_LABELS: Record<TIdentifierType, string> = {
  sku: "SKU",
  barcode: "Barcode",
  batch: "Batch number",
  invoice: "Invoice number",
  purchase_order: "Purchase order",
  supplier_ref: "Supplier reference",
};

const TOKEN_HELP = "{PREFIX} {BRANCH} {YYYY} {YY} {MM} {DD} {SEQ:5} {RAND:4} {NAME:4} {OPT:3} {CHECK}";

interface IDraft {
  template: string;
  prefix: string;
  reset: boolean;
}

function draftFrom(template: IIdentifierTemplate): IDraft {
  return { template: template.template, prefix: template.prefix ?? "", reset: false };
}

function TemplateRow({
  template,
  draft,
  canEdit,
  onChange,
  onPreview,
}: {
  template: IIdentifierTemplate;
  draft: IDraft;
  canEdit: boolean;
  onChange: (draft: IDraft) => void;
  onPreview: NumberingTemplatesCardProps["onPreview"];
}) {
  const edited = draft.template !== template.template || draft.prefix !== (template.prefix ?? "");
  const debounced = useDebounce(useMemo(() => `${draft.template}\u0000${draft.prefix}`, [draft.template, draft.prefix]));
  const [fetched, setFetched] = useState<{ key: string; value: string | null; error: string | null } | null>(null);
  const [nextTemplate, nextPrefix] = debounced.split("\u0000");
  const isSaved = nextTemplate === template.template && nextPrefix === (template.prefix ?? "");
  const isBlank = !nextTemplate.trim();

  useEffect(() => {
    if (isSaved || isBlank) return;
    let cancelled = false;
    void onPreview({ type: template.type, template: nextTemplate, prefix: nextPrefix || null }).then((result) => {
      if (!cancelled) setFetched({ key: debounced, value: result.preview, error: result.error });
    });
    return () => {
      cancelled = true;
    };
  }, [debounced, isBlank, isSaved, nextPrefix, nextTemplate, onPreview, template.type]);

  const preview = isSaved
    ? { value: template.preview, error: null }
    : isBlank
      ? { value: null, error: "Enter a template." }
      : fetched?.key === debounced
        ? fetched
        : { value: null, error: null };

  const label = TYPE_LABELS[template.type];
  const usesPrefix = draft.template.includes("{PREFIX}");

  return (
    <li className="flex flex-col gap-3 rounded-[1rem] border-[1.5px] border-border bg-background p-4 transition-transform hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-semibold">{label}</span>
          {template.is_default && !edited && !draft.reset ? <Badge variant="outline">Default</Badge> : null}
          {draft.reset ? <Badge variant="outline">Back to default on save</Badge> : null}
        </div>
        {canEdit && !template.is_default && !draft.reset ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ ...draftFrom(template), reset: true })}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Use default</span>
          </Button>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_7rem]">
        <Input
          aria-label={`${label} template`}
          value={draft.template}
          disabled={!canEdit}
          maxLength={120}
          className="font-mono"
          onChange={(event) => onChange({ ...draft, template: event.target.value.toUpperCase(), reset: false })}
        />
        {usesPrefix ? (
          <Input
            aria-label={`${label} prefix`}
            value={draft.prefix}
            disabled={!canEdit}
            maxLength={12}
            placeholder="Prefix"
            className="font-mono"
            onChange={(event) => onChange({ ...draft, prefix: event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""), reset: false })}
          />
        ) : null}
      </div>
      <p className="min-w-0 text-sm" aria-live="polite">
        {preview.error ? (
          <span className="text-destructive">{preview.error}</span>
        ) : (
          <>
            <span className="text-(--lp-muted)">Next: </span>
            <span className="break-all font-mono font-semibold">{preview.value ?? "…"}</span>
          </>
        )}
      </p>
    </li>
  );
}

/** Per-business numbering templates for SKUs, barcodes, batches, invoices and references, with a live preview of the next value. */
export function NumberingTemplatesCard({ templates, canEdit, saving, error, onPreview, onSave }: NumberingTemplatesCardProps) {
  const [drafts, setDrafts] = useState<Partial<Record<TIdentifierType, IDraft>>>({});
  const [loadedTemplates, setLoadedTemplates] = useState(templates);

  // Fresh templates from the server (after a save) replace any drafts.
  if (templates !== loadedTemplates) {
    setLoadedTemplates(templates);
    setDrafts({});
  }

  const changes = (templates ?? []).flatMap((template): IIdentifierTemplateInput[] => {
    const draft = drafts[template.type];
    if (!draft) return [];
    if (draft.reset) return [{ type: template.type, template: null }];
    if (draft.template === template.template && draft.prefix === (template.prefix ?? "")) return [];
    return [{ type: template.type, template: draft.template.trim(), prefix: draft.prefix || null }];
  });

  return (
    <section className="flex flex-col gap-4 rounded-[1.25rem] border-0 bg-card p-5 sm:p-6">
      <div>
        <h2 className="font-heading text-lg font-semibold">Number formats</h2>
        <p className="text-sm text-(--lp-muted)">
          Used by the Generate buttons beside SKU, barcode, batch and order number fields. A change only affects new numbers; running sequences never restart.
        </p>
        <p className="mt-2 break-words font-mono text-xs text-(--lp-muted)">{TOKEN_HELP}</p>
      </div>

      {templates ? (
        <ul className="flex flex-col gap-3">
          {templates.map((template) => {
            const draft = drafts[template.type] ?? draftFrom(template);
            return (
              <TemplateRow
                key={template.type}
                template={template}
                draft={draft}
                canEdit={canEdit && !saving}
                onPreview={onPreview}
                onChange={(next) => setDrafts((current) => ({ ...current, [template.type]: next }))}
              />
            );
          })}
        </ul>
      ) : (
        <div className="h-40 animate-pulse rounded-[1rem] bg-muted" aria-hidden="true" />
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {canEdit ? (
        <Button type="button" variant="forest" pending={saving} disabled={saving || changes.length === 0} onClick={() => onSave(changes)} className="h-11 self-start rounded-[1rem] px-6">
          Save number formats
        </Button>
      ) : null}
    </section>
  );
}
