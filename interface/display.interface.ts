export type TDisplayPhase = "idle" | "cart" | "paying" | "paid";

export interface IDisplayLine {
  name: string;
  quantity: number;
  total_minor: number;
}

export interface IDisplayTaxLine {
  name: string;
  rate_bp: number;
  amount_minor: number;
}

export interface IDisplayState {
  phase: TDisplayPhase;
  currency?: string | null;
  lines?: IDisplayLine[];
  totals?: { subtotal_minor?: number; discount_minor?: number; tax_minor?: number; total_minor?: number; service_fee_minor?: number };
  tax_lines?: IDisplayTaxLine[];
  pay_url?: string | null;
  message?: string | null;
  order_id?: string | null;
  handover?: boolean;
  pay_path?: string | null;
  sent_at?: number;
}

export interface IDisplaySnapshot {
  store_name: string;
  shop_code?: string | null;
  tax_pricing_mode?: "inclusive" | "exclusive" | string;
  /** Whether shoppers may pay on this screen for the paired shift: the store setting, or the cashier's override. */
  self_checkout?: boolean;
  shift_id?: string | null;
  feedback?: { enabled: boolean; served_by: string | null };
  state: IDisplayState;
  enrol?: { screen_id: string; secret: string };
}

export interface IDisplayPairResult extends Partial<IDisplaySnapshot> {
  status: "paired" | "pending" | "denied";
  token?: string;
  channel?: string;
  claim?: string;
}

export interface IDisplayStandbyResult {
  status: "waiting" | "attach";
  token?: string;
  channel?: string;
}

export interface IDisplayPairing {
  session_id: string;
  code: string;
}

export interface IDisplayStatus {
  code: string;
  paired: boolean;
  online: boolean;
  pending: { label: string } | null;
}

export interface IDisplayScreen {
  id: string;
  name: string;
  online: boolean;
}

export interface IFeedbackSubmission {
  rating: number;
  tags: string[];
  comment?: string;
}

export interface IFeedbackAggregate {
  count: number;
  average: number | null;
  distribution: Record<string, number>;
}

export interface IFeedbackReport {
  can_see_all: boolean;
  overall: IFeedbackAggregate;
  staff: (IFeedbackAggregate & { user_id: string; name: string })[];
  recent: { rating: number; tags: string[]; comment: string | null; cashier: string; created_at: string | null }[];
}

export interface IFeedbackSettings {
  enabled: boolean;
  show_cashier_name: boolean;
}
