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
  totals?: { subtotal_minor?: number; discount_minor?: number; tax_minor?: number; total_minor?: number };
  tax_lines?: IDisplayTaxLine[];
  pay_url?: string | null;
  message?: string | null;
}

export interface IDisplaySnapshot {
  store_name: string;
  tax_pricing_mode?: "inclusive" | "exclusive" | string;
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
