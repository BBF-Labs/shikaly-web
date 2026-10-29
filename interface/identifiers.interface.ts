export type TIdentifierType = "sku" | "barcode" | "batch" | "invoice" | "purchase_order" | "supplier_ref";

/** `preview` fills a field and reserves nothing; `reserve` consumes the next sequence number. */
export type TIdentifierMode = "preview" | "reserve";

export interface IIdentifierContext {
  name?: string | null;
  options?: string[];
  branch_id?: string | null;
}

export interface IGenerateIdentifiersRequest {
  type: TIdentifierType;
  mode?: TIdentifierMode;
  count?: number;
  context?: IIdentifierContext;
}

export interface IGeneratedIdentifiers {
  type: TIdentifierType;
  mode: TIdentifierMode;
  values: string[];
}

export interface IIdentifierTemplate {
  type: TIdentifierType;
  template: string;
  prefix: string | null;
  is_default: boolean;
  preview: string;
}

export interface IIdentifierTemplateInput {
  type: TIdentifierType;
  /** `null` or an empty string restores the platform default. */
  template: string | null;
  prefix?: string | null;
}

export interface IUpdateIdentifierTemplatesRequest {
  templates: IIdentifierTemplateInput[];
}

export interface IPreviewIdentifierTemplateRequest {
  type: TIdentifierType;
  template: string;
  prefix?: string | null;
}

export interface IIdentifierTemplatePreview {
  type: TIdentifierType;
  preview: string;
}

/** Generates one value for a field; resolves `null` when generation failed (the caller already showed why). */
export type TGenerateIdentifier = (
  type: TIdentifierType,
  context?: IIdentifierContext,
) => Promise<string | null>;
