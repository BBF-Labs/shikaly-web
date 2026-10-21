export interface IPublicDocumentLine {
  name: string;
  qty: string;
  unit: string;
  amount: string;
}

export interface IPublicDocument {
  id: string;
  kind: string;
  formatted_number: string;
  issued_at: string | null;
  currency: string | null;
  business: {
    name: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    footer: string | null;
  };
  branch: string | null;
  order_number: string | null;
  lines: IPublicDocumentLine[];
  totals: Record<string, string>;
  payment: {
    status: "paid" | "unpaid";
    method: string | null;
    tendered: string | null;
    change_due: string | null;
  };
  pdf_url: string;
}
