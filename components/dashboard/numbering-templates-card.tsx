"use client";

import { Minus, Plus, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OptionCard } from "@/components/ui/option-card";
import { Switch } from "@/components/ui/switch";
import { useDebounce } from "@/hooks/use-debounce";
import type { IIdentifierTemplate, IIdentifierTemplateInput, IPreviewIdentifierTemplateRequest, TIdentifierType } from "@/interface";
import {
  BARCODE_PRESETS,
  NUMBERING_DIGIT_CHOICES,
  NUMBERING_PIECE_OPTIONS,
  SKU_NAME_TEMPLATE,
  buildNumberingPieces,
  buildSimpleNumbering,
  clampPieceSize,
  cleanNumberingText,
  numberingPieceOptionsFor,
  parseNumberingPieces,
  parseSimpleNumbering,
  type ISimpleNumbering,
  type TNumberingDate,
  type TNumberingPiece,
} from "@/lib";

import { PillTabs } from "./pill-tabs";

export interface NumberingTemplatesCardProps {
  templates: IIdentifierTemplate[] | undefined;
  canEdit: boolean;
  saving: boolean;
  error: string | null;
  onPreview: (body: IPreviewIdentifierTemplateRequest) => Promise<{ preview: string | null; error: string | null }>;
  onSave: (templates: IIdentifierTemplateInput[]) => void;
}

const TYPE_COPY: Record<TIdentifierType, { label: string; hint: string }> = {
  sku: { label: "Product code (SKU)", hint: "The short code you use to find a product." },
  barcode: { label: "Barcode", hint: "For products that arrive without a barcode." },
  batch: { label: "Batch number", hint: "Given to each delivery of stock." },
  invoice: { label: "Invoice number", hint: "Printed on invoices you send to customers." },
  purchase_order: { label: "Purchase order", hint: "Printed on orders you send to suppliers." },
  supplier_ref: { label: "Supplier reference", hint: "Your own reference for each supplier." },
};

const DATE_OPTIONS: { value: TNumberingDate; label: string }[] = [
  { value: "none", label: "No date" },
  { value: "year", label: "Year" },
  { value: "month", label: "Year and month" },
  { value: "day", label: "Full date" },
];

const DIGIT_OPTIONS = NUMBERING_DIGIT_CHOICES.map((digits) => ({
  value: String(digits),
  label: <span className="font-mono">{"1".padStart(digits, "0")}</span>,
}));

const RUNNING_SKU: ISimpleNumbering = { hasPrefix: true, branch: false, date: "none", digits: 5 };
const RUNNING_SKU_PREFIX = "SKU";

interface IDraft {
  template: string;
  prefix: string;
  reset: boolean;
}

function draftFrom(template: IIdentifierTemplate): IDraft {
  return { template: template.template, prefix: template.prefix ?? "", reset: false };
}

function cleanPrefix(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

function SimpleControls({
  label,
  simple,
  prefix,
  disabled,
  onChange,
}: {
  label: string;
  simple: ISimpleNumbering;
  prefix: string;
  disabled: boolean;
  onChange: (simple: ISimpleNumbering, prefix: string) => void;
}) {
  const prefixId = useId();

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={prefixId} className="text-sm font-medium text-(--lp-ink)">
          Starts with
        </label>
        <Input
          id={prefixId}
          value={prefix}
          disabled={disabled}
          maxLength={12}
          placeholder="Nothing"
          className="font-mono sm:max-w-40"
          onChange={(event) => {
            const next = cleanPrefix(event.target.value);
            onChange({ ...simple, hasPrefix: next !== "" }, next);
          }}
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-(--lp-ink)">Add the branch code</p>
          <p className="text-sm text-(--lp-muted)">Shows which branch made the number.</p>
        </div>
        <Switch
          label={`Add the branch code to the ${label.toLowerCase()}`}
          checked={simple.branch}
          disabled={disabled}
          onCheckedChange={(branch) => onChange({ ...simple, branch }, prefix)}
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <p className="text-sm font-medium text-(--lp-ink)">Date in the number</p>
        <PillTabs
          label={`${label} date`}
          value={simple.date}
          options={DATE_OPTIONS}
          className={disabled ? "pointer-events-none w-fit flex-wrap rounded-[1.5rem] bg-(--lp-bg) opacity-50" : "w-fit flex-wrap rounded-[1.5rem] bg-(--lp-bg)"}
          onChange={(date) => onChange({ ...simple, date }, prefix)}
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <p className="text-sm font-medium text-(--lp-ink)">Counter length</p>
        <PillTabs
          label={`${label} counter length`}
          value={String(simple.digits)}
          options={DIGIT_OPTIONS}
          className={disabled ? "pointer-events-none w-fit flex-wrap rounded-[1.5rem] bg-(--lp-bg) opacity-50" : "w-fit flex-wrap rounded-[1.5rem] bg-(--lp-bg)"}
          onChange={(digits) => onChange({ ...simple, digits: Number(digits) }, prefix)}
        />
      </div>
    </div>
  );
}

const PIECE_CHIP = "inline-flex h-11 items-center gap-1 rounded-full bg-(--lp-bg) py-1 pr-1 pl-3.5 text-sm font-medium text-(--lp-ink)";

function PieceBuilder({
  type,
  label,
  template,
  prefix,
  disabled,
  onChange,
}: {
  type: TIdentifierType;
  label: string;
  template: string;
  prefix: string;
  disabled: boolean;
  onChange: (template: string, prefix: string) => void;
}) {
  const [pieces, setPieces] = useState<TNumberingPiece[]>(() => parseNumberingPieces(template));
  const options = numberingPieceOptionsFor(type);
  const digitsOnly = type === "barcode";

  if (buildNumberingPieces(pieces) !== template) {
    setPieces(parseNumberingPieces(template));
  }

  const commit = (next: TNumberingPiece[], nextPrefix = prefix) => {
    setPieces(next);
    onChange(buildNumberingPieces(next), nextPrefix);
  };
  const replaceAt = (index: number, piece: TNumberingPiece) => commit(pieces.map((current, at) => (at === index ? piece : current)));
  const removeAt = (index: number) => commit(pieces.filter((_, at) => at !== index));

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-sm font-medium text-(--lp-ink)">Your own format</p>
        <p className="text-sm text-(--lp-muted)">Add pieces in the order they should appear. The preview above shows the result.</p>
      </div>

      <ol aria-label={`${label} pieces`} className="flex flex-wrap items-center gap-1.5">
        {pieces.length === 0 ? <li className="text-sm text-(--lp-muted)">No pieces yet. Add one below.</li> : null}
        {pieces.map((piece, index) => {
          const option = piece.kind === "token" ? NUMBERING_PIECE_OPTIONS.find((candidate) => candidate.name === piece.name) : null;
          const name = piece.kind === "text" ? "Text" : (option?.label ?? piece.name);
          return (
            <li key={index} className={PIECE_CHIP}>
              {piece.kind === "text" ? (
                <Input
                  aria-label={`Text in the ${label.toLowerCase()}`}
                  size="sm"
                  value={piece.value}
                  disabled={disabled}
                  placeholder="Type text"
                  className="h-8 w-24 border-0 bg-(--lp-surface) px-2.5 font-mono"
                  onChange={(event) => replaceAt(index, { kind: "text", value: cleanNumberingText(event.target.value, digitsOnly) })}
                />
              ) : (
                <span>{name}</span>
              )}
              {piece.kind === "token" && piece.name === "PREFIX" ? (
                <Input
                  aria-label={`Starting text of the ${label.toLowerCase()}`}
                  size="sm"
                  value={prefix}
                  disabled={disabled}
                  maxLength={12}
                  placeholder="INV"
                  className="h-8 w-20 border-0 bg-(--lp-surface) px-2.5 font-mono"
                  onChange={(event) => commit(pieces, cleanPrefix(event.target.value))}
                />
              ) : null}
              {piece.kind === "token" && piece.size !== null ? (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-(--lp-surface) px-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={disabled || piece.size <= 1}
                    aria-label={`Make ${name} shorter`}
                    onClick={() => replaceAt(index, { ...piece, size: clampPieceSize((piece.size ?? 1) - 1) })}
                  >
                    <Minus aria-hidden="true" />
                  </Button>
                  <span className="min-w-5 text-center font-mono" aria-label={`${name} length`}>
                    {piece.size}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={disabled || piece.size >= 12}
                    aria-label={`Make ${name} longer`}
                    onClick={() => replaceAt(index, { ...piece, size: clampPieceSize((piece.size ?? 1) + 1) })}
                  >
                    <Plus aria-hidden="true" />
                  </Button>
                </span>
              ) : null}
              <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} aria-label={`Remove ${name}`} onClick={() => removeAt(index)}>
                <X aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-sm text-(--lp-muted)">Add:</span>
        <Button type="button" variant="outline" size="xs" disabled={disabled} onClick={() => commit([...pieces, { kind: "text", value: digitsOnly ? "2" : "-" }])}>
          <Plus aria-hidden="true" />
          {digitsOnly ? "Fixed digits" : "Your text"}
        </Button>
        {options.map((option) => (
          <Button
            key={option.name}
            type="button"
            variant="outline"
            size="xs"
            disabled={disabled}
            title={`Like ${option.example}`}
            onClick={() => commit([...pieces, { kind: "token", name: option.name, size: option.defaultSize }])}
          >
            <Plus aria-hidden="true" />
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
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
  const [advancedOpen, setAdvancedOpen] = useState(false);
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
      ? { value: null, error: "Enter a format." }
      : fetched?.key === debounced
        ? fetched
        : { value: null, error: null };

  const { label, hint } = TYPE_COPY[template.type];
  const simple = template.type === "barcode" ? null : parseSimpleNumbering(draft.template);
  const isBarcodePreset = BARCODE_PRESETS.some((preset) => preset.template === draft.template);
  const isNameSku = template.type === "sku" && draft.template === SKU_NAME_TEMPLATE;
  const fitsSimpleControls = template.type === "barcode" ? isBarcodePreset : isNameSku || simple !== null;
  const showAdvanced = advancedOpen || !fitsSimpleControls;
  const change = (next: Partial<IDraft>) => onChange({ ...draft, ...next, reset: false });

  return (
    <li className="flex flex-col gap-5 rounded-[1.25rem] bg-(--lp-surface) p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-(--lp-ink)">{label}</h3>
            {template.is_default && !edited && !draft.reset ? <Badge variant="muted">Standard</Badge> : null}
            {draft.reset ? <Badge variant="muted">Back to standard on save</Badge> : null}
          </div>
          <p className="text-sm text-(--lp-muted)">{hint}</p>
        </div>
        {canEdit && !template.is_default && !draft.reset ? (
          <Button type="button" variant="outline" size="sm" onClick={() => onChange({ ...draftFrom(template), reset: true })}>
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Use standard</span>
          </Button>
        ) : null}
      </div>

      <div className="rounded-[1rem] bg-(--lp-bg) px-4 py-3" aria-live="polite">
        <p className="text-sm text-(--lp-muted)">Your next one will look like</p>
        {preview.error ? (
          <p className="text-sm font-medium text-destructive">{preview.error}</p>
        ) : (
          <p className="break-all font-mono text-2xl font-semibold tracking-tight text-(--lp-ink)">{preview.value ?? "…"}</p>
        )}
      </div>

      {template.type === "barcode" ? (
        <div role="radiogroup" aria-label="Barcode length" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {BARCODE_PRESETS.map((preset) => (
            <OptionCard
              key={preset.template}
              title={preset.title}
              description={preset.description}
              selected={draft.template === preset.template}
              disabled={!canEdit}
              className="items-start bg-(--lp-bg) [&_span]:whitespace-normal"
              onClick={() => change({ template: preset.template, prefix: "" })}
            />
          ))}
        </div>
      ) : null}

      {template.type === "sku" ? (
        <div role="radiogroup" aria-label="How product codes are made" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <OptionCard
            title="From the product name"
            description="Like PARA-500-7K2M"
            selected={isNameSku}
            disabled={!canEdit}
            className="bg-(--lp-bg)"
            onClick={() => change({ template: SKU_NAME_TEMPLATE, prefix: "" })}
          />
          <OptionCard
            title="A running number"
            description="Like SKU-00042"
            selected={simple !== null}
            disabled={!canEdit}
            className="bg-(--lp-bg)"
            onClick={() => {
              if (simple) return;
              change({ template: buildSimpleNumbering(RUNNING_SKU), prefix: draft.prefix || RUNNING_SKU_PREFIX });
            }}
          />
        </div>
      ) : null}

      {simple ? (
        <SimpleControls
          label={label}
          simple={simple}
          prefix={simple.hasPrefix ? draft.prefix : ""}
          disabled={!canEdit}
          onChange={(next, prefix) => change({ template: buildSimpleNumbering(next), prefix })}
        />
      ) : null}

      {showAdvanced ? (
        <PieceBuilder
          type={template.type}
          label={label}
          template={draft.template}
          prefix={draft.prefix}
          disabled={!canEdit}
          onChange={(nextTemplate, nextPrefix) => change({ template: nextTemplate, prefix: nextPrefix })}
        />
      ) : null}

      {canEdit && fitsSimpleControls ? (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setAdvancedOpen((open) => !open)}>
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          <span>{advancedOpen ? "Hide my own format" : "Write my own format"}</span>
        </Button>
      ) : null}
    </li>
  );
}

export function NumberingTemplatesCard({ templates, canEdit, saving, error, onPreview, onSave }: NumberingTemplatesCardProps) {
  const [drafts, setDrafts] = useState<Partial<Record<TIdentifierType, IDraft>>>({});
  const [loadedTemplates, setLoadedTemplates] = useState(templates);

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
    <section className="flex flex-col gap-4">
      <p className="text-sm text-(--lp-muted)">
        These are the numbers the Generate buttons fill in. A change only affects new numbers, and counters never start again.
        Receipt numbers are set automatically for each branch and till, so they are not listed here.
      </p>

      {templates ? (
        <ul className="flex flex-col gap-3">
          {templates.map((template) => (
            <TemplateRow
              key={template.type}
              template={template}
              draft={drafts[template.type] ?? draftFrom(template)}
              canEdit={canEdit && !saving}
              onPreview={onPreview}
              onChange={(next) => setDrafts((current) => ({ ...current, [template.type]: next }))}
            />
          ))}
        </ul>
      ) : (
        <div className="h-40 animate-pulse rounded-[1.25rem] bg-(--lp-surface)" aria-hidden="true" />
      )}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {canEdit ? (
        <Button type="button" variant="forest" pending={saving} disabled={saving || changes.length === 0} onClick={() => onSave(changes)} className="self-start">
          Save number formats
        </Button>
      ) : null}
    </section>
  );
}
