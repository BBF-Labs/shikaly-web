export interface IContactRequest {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  topic?: "demo" | "careers";
}

export interface IContactReceipt {
  received: boolean;
}
