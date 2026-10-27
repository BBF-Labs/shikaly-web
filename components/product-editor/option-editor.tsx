import { ArrowLeft, ArrowRight, Check, Eye, Layers, LoaderCircle, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EditorSection, Field, FIELD_INPUT_CLASS } from "@/components/product-editor/field";
import type { IOptionsPreview } from "@/interface";
import { moveItem, PRODUCT_EDITOR_LIMITS, type IOptionDraft } from "@/lib";

export interface MapChoice {
  key: string;
  label: string;
}

export interface OptionEditorProps {
  options: IOptionDraft[];
  onChange: (options: IOptionDraft[]) => void;
  enabled: boolean;
  total: number;
  error: string | null;
  mode: "create" | "edit";
  preview: IOptionsPreview | null;
  previewStale: boolean;
  isPreviewing: boolean;
  isSaving: boolean;
  dirty: boolean;
  onPreview: () => void;
  onSave: () => void;
  firstTime: boolean;
  mapChoices: MapChoice[];
  mapKey: string;
  onMapChange: (key: string) => void;
}

interface ValueChipsProps {
  index: number;
  option: IOptionDraft;
  onChange: (option: IOptionDraft) => void;
}

function ValueChips({ index, option, onChange }: ValueChipsProps) {
  const [draft, setDraft] = useState("");

  const addValues = (raw: string) => {
    const incoming = raw.split(",").map((value) => value.trim()).filter(Boolean);
    if (incoming.length === 0) return;
    const known = new Set(option.values.map((value) => value.toLowerCase()));
    const fresh = incoming.filter((value) => {
      if (known.has(value.toLowerCase())) return false;
      known.add(value.toLowerCase());
      return true;
    });
    onChange({ ...option, values: [...option.values, ...fresh].slice(0, PRODUCT_EDITOR_LIMITS.MAX_VALUES_PER_OPTION) });
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-2" aria-label={`${option.name || `Option ${index + 1}`} values`}>
        {option.values.map((value, valueIndex) => (
          <li key={value} className="flex items-center rounded-full bg-(--lp-raise,var(--bg-2)) pl-1 text-sm font-medium ring-1 ring-border">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              disabled={valueIndex === 0}
              onClick={() => onChange({ ...option, values: moveItem(option.values, valueIndex, valueIndex - 1) })}
              aria-label={`Move ${value} earlier`}
              className="size-8 md:size-7"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
            </Button>
            <span className="px-1">{value}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              disabled={valueIndex === option.values.length - 1}
              onClick={() => onChange({ ...option, values: moveItem(option.values, valueIndex, valueIndex + 1) })}
              aria-label={`Move ${value} later`}
              className="size-8 md:size-7"
            >
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => onChange({ ...option, values: option.values.filter((_, i) => i !== valueIndex) })}
              aria-label={`Remove ${value}`}
              className="size-8 md:size-7"
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Input
          value={draft}
          className={FIELD_INPUT_CLASS}
          placeholder="Type a value, press Enter"
          aria-label={`Add a value to ${option.name || `option ${index + 1}`}`}
          enterKeyHint="done"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addValues(draft);
            }
          }}
          onBlur={() => addValues(draft)}
        />
        <Button type="button" variant="outline" onClick={() => addValues(draft)} disabled={!draft.trim()}>
          <Plus className="size-4" aria-hidden="true" />
          <span>Add</span>
        </Button>
      </div>
    </div>
  );
}

export function OptionEditor(props: OptionEditorProps) {
  const { options, onChange, enabled, total, error, mode, preview, previewStale, isPreviewing, isSaving, dirty } = props;

  if (!enabled && options.length === 0) {
    return (
      <EditorSection id="options" title="Options" description="Sell one product in several colours, sizes or storage tiers.">
        <div className="flex items-start gap-3 rounded-2xl bg-(--lp-raise,var(--bg-2)) p-4 text-sm">
          <Layers className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-stone dark:text-muted-foreground">
            Options and variants are not part of your current plan or business type. Upgrade your plan or change your store
            type in settings to sell one product in several versions.
          </p>
        </div>
      </EditorSection>
    );
  }

  const update = (index: number, option: IOptionDraft) => onChange(options.map((item, i) => (i === index ? option : item)));
  const overLimit = total > PRODUCT_EDITOR_LIMITS.MAX_VARIANTS;
  const newCount = preview ? preview.combinations.filter((combination) => !combination.exists).length : null;
  const canPreview = mode === "edit" && enabled && !error && !overLimit && options.length > 0;

  return (
    <EditorSection id="options"
      title="Options"
      description={`Up to ${PRODUCT_EDITOR_LIMITS.MAX_OPTIONS} options, such as Colour or Storage. Every combination becomes a variant with its own price and stock.`}
      action={
        enabled && options.length < PRODUCT_EDITOR_LIMITS.MAX_OPTIONS ? (
          <Button type="button" variant="outline" size="sm" onClick={() => onChange([...options, { name: "", values: [] }])}>
            <Plus className="size-4" aria-hidden="true" />
            <span>Add option</span>
          </Button>
        ) : null
      }
    >
      {!enabled ? (
        <p className="mb-4 rounded-2xl bg-(--lp-raise,var(--bg-2)) p-3 text-sm text-stone dark:text-muted-foreground">
          Variants are not on your current plan, so options are read only.
        </p>
      ) : null}

      {options.length === 0 ? (
        <p className="text-sm text-stone dark:text-muted-foreground">
          This product has no options. Add one if it comes in more than one version.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {options.map((option, index) => (
            <div key={index} className="flex flex-col gap-3 rounded-2xl p-3 ring-1 ring-border md:p-4">
              <div className="flex items-end gap-2">
                <Field label={`Option ${index + 1} name`} className="flex-1">
                  {(id) => (
                    <Input
                      id={id}
                      value={option.name}
                      className={FIELD_INPUT_CLASS}
                      placeholder="e.g. Colour"
                      maxLength={50}
                      disabled={!enabled}
                      onChange={(event) => update(index, { ...option, name: event.target.value })}
                    />
                  )}
                </Field>
                {enabled ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onChange(options.filter((_, i) => i !== index))}
                    aria-label={`Remove option ${option.name || index + 1}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
              {enabled ? <ValueChips index={index} option={option} onChange={(next) => update(index, next)} /> : null}
            </div>
          ))}
        </div>
      )}

      {options.length > 0 ? (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant={overLimit ? "destructive" : "outline"}>
              {total} {total === 1 ? "combination" : "combinations"} of {PRODUCT_EDITOR_LIMITS.MAX_VARIANTS} allowed
            </Badge>
            {newCount !== null && !previewStale ? <Badge variant="forest">{newCount} new</Badge> : null}
            {previewStale && preview ? <span className="text-stone dark:text-muted-foreground">Options changed, preview again.</span> : null}
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
          {overLimit ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              Remove some values: a product can have at most {PRODUCT_EDITOR_LIMITS.MAX_VARIANTS} variants.
            </p>
          ) : null}

          {preview && !previewStale ? (
            <ul className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto text-xs" aria-label="Combinations">
              {preview.combinations.map((combination) => (
                <li key={combination.label}>
                  <Badge variant={combination.exists ? "muted" : "success"}>
                    {combination.label || "Default"}
                    {combination.exists ? "" : " (new)"}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : null}

          {mode === "edit" && props.firstTime ? (
            <Field label="Which combination is today's product?" hint="Its stock, SKU, barcode and price move to the combination you pick.">
              {(id) => (
                <Select value={props.mapKey} onValueChange={(next) => props.onMapChange(next ?? "")}>
                  <SelectTrigger id={id} className={FIELD_INPUT_CLASS}>
                    <SelectValue placeholder="Choose a combination" />
                  </SelectTrigger>
                  <SelectContent>
                    {props.mapChoices.map((choice) => (
                      <SelectItem key={choice.key} value={choice.key}>
                        {choice.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </Field>
          ) : null}

          {mode === "edit" && enabled ? (
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={props.onPreview} disabled={!canPreview || isPreviewing || isSaving}>
                {isPreviewing ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                <span>Preview combinations</span>
              </Button>
              <Button
                type="button"
                variant="forest"
                onClick={props.onSave}
                disabled={!dirty || !canPreview || !preview || previewStale || isSaving || (props.firstTime && !props.mapKey)}
              >
                {isSaving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
                <span>Save options</span>
              </Button>
            </div>
          ) : null}
        </div>
      ) : mode === "edit" && enabled && dirty ? (
        <div className="mt-4">
          <p className="mb-2 text-sm text-stone dark:text-muted-foreground">Removing every option turns this back into a plain product.</p>
          <Button type="button" variant="forest" onClick={props.onSave} disabled={isSaving}>
            {isSaving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            <span>Save options</span>
          </Button>
        </div>
      ) : null}
    </EditorSection>
  );
}
