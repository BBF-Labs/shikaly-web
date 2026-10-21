export type TDisplayPhase = "idle" | "cart" | "paying" | "paid";

export interface IDisplayLine {
  name: string;
  quantity: number;
  total_minor: number;
}

export interface IDisplayState {
  phase: TDisplayPhase;
  currency?: string | null;
  lines?: IDisplayLine[];
  totals?: { subtotal_minor?: number; discount_minor?: number; tax_minor?: number; total_minor?: number };
  pay_url?: string | null;
  message?: string | null;
}

export interface IDisplaySnapshot {
  store_name: string;
  state: IDisplayState;
}

export interface IDisplayPairResult extends IDisplaySnapshot {
  token: string;
  channel: string;
}

export interface IDisplayPairing {
  session_id: string;
  code: string;
  expires_at: string;
}

export interface IDisplayStatus {
  paired: boolean;
  online: boolean;
}
