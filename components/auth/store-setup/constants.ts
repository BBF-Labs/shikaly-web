import {
  GraduationCap,
  MessageCircle,
  Pill,
  Shirt,
  ShoppingCart,
  Smartphone,
} from "lucide-react";

import type {
  IBusinessCategory,
  ICountry,
  ICurrency,
  IPaymentMode,
  IPaymentProviderRef,
} from "@/interface";
import type { StoreSetupValues } from "@/lib";

export interface StoreSetupFormProps {
  businessName?: string;
  countries: ICountry[];
  countriesLoading?: boolean;
  currencies?: ICurrency[];
  currenciesLoading?: boolean;
  regions: string[];
  regionsLoading?: boolean;
  categories?: IBusinessCategory[];
  categoriesLoading?: boolean;
  paymentModes?: IPaymentMode[];
  paymentModesLoading?: boolean;
  paymentProviders?: IPaymentProviderRef[];
  paymentProvidersLoading?: boolean;
  currency?: ICurrency | null;
  userEmail?: string | null;
  userPhone?: string | null;
  defaultValues: Partial<StoreSetupValues>;
  countryDetected?: boolean;
  onCountryChange: (countryCode: string) => void;
  onSubmit: (values: StoreSetupValues) => void;
  pending?: boolean;
  error?: { title: string; messages: string[] } | null;
  fieldErrors?: Partial<Record<keyof StoreSetupValues, string>>;
}

export const CATEGORY_ICON_MAP: Record<string, typeof ShoppingCart> = {
  supermarket: ShoppingCart,
  "shopping-cart": ShoppingCart,
  pharmacy: Pill,
  pill: Pill,
  fashion: Shirt,
  shirt: Shirt,
  electronics: Smartphone,
  smartphone: Smartphone,
  food: GraduationCap,
  "graduation-cap": GraduationCap,
  general: MessageCircle,
  "message-circle": MessageCircle,
};

export const DEFAULT_CURRENCIES: ICurrency[] = [
  { code: "GHS", name: "Ghanaian Cedi", symbol: "GH₵", decimals: 2, minor_unit: 100 },
  { code: "USD", name: "US Dollar", symbol: "$", decimals: 2, minor_unit: 100 },
  { code: "EUR", name: "Euro", symbol: "€", decimals: 2, minor_unit: 100 },
  { code: "GBP", name: "British Pound", symbol: "£", decimals: 2, minor_unit: 100 },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦", decimals: 2, minor_unit: 100 },
  { code: "KES", name: "Kenyan Shilling", symbol: "KSh", decimals: 2, minor_unit: 100 },
  { code: "XOF", name: "West African CFA Franc", symbol: "CFA", decimals: 0, minor_unit: 1 },
  { code: "ZAR", name: "South African Rand", symbol: "R", decimals: 2, minor_unit: 100 },
];

export const CITY_EXAMPLES: Record<string, string> = {
  GH: "e.g. Accra or Kumasi",
  NG: "e.g. Lagos or Abuja",
  KE: "e.g. Nairobi or Mombasa",
};

export const ADDRESS_EXAMPLES: Record<string, string> = {
  GH: "GA-183-9021",
  NG: "e.g. 14 Marina Road, Victoria Island",
  KE: "e.g. 12 Kimathi St, Nairobi",
};

export const PAYMENT_MODE_DETAILS = {
  manual: {
    title: "Manual",
    badge: "Ready now",
    price: "0% fee",
    desc: "Cash, plus MoMo confirmed by cashier at till.",
    pros: [
      "Start selling immediately — zero verification wait",
      "Works 100% offline without internet connection",
      "No payment processor percentage deductions",
    ],
    cons: [
      "Cashier must manually verify customer MoMo SMS",
      "Daily payouts are not automated to your bank",
    ],
    footer: "Best for single tills & fast counter sales",
  },
  integrated: {
    title: "Integrated",
    badge: "Recommended",
    price: "Automated",
    desc: "Direct card & MoMo prompts with bank deposits.",
    pros: [
      "Automated USSD prompt on customer phone in 3s",
      "Automated daily payout sweeps directly to bank or MoMo",
      "Eliminates fake SMS & cashier fraud completely",
    ],
    cons: [
      "Requires business KYC documentation to activate",
      "GH₵5 flat fee per automated settlement sweep",
    ],
    footer: "Best for growing shops & multi-staff branches",
  },
} as const;

export const DETAILED_PAYMENT_PROVIDERS = [
  {
    value: "paystack",
    label: "Paystack",
    badge: "Popular in Ghana & Nigeria",
    fee: "1.95% + 50p",
    pros: ["Instant 3s USSD prompt for MTN, Telecel & AT", "Automated daily sweeps to local banks"],
    cons: ["Requires KYC documents for full limits"],
  },
  {
    value: "korba",
    label: "Korba",
    badge: "Ghana USSD & GhIPSS Rails",
    fee: "1.25% local rails",
    pros: ["Direct GhIPSS, MTN MoMo, Telecel & AT routing", "Low local transaction fees for Ghanaian shops"],
    cons: ["Exclusively built for Ghana cedi settlements"],
  },
  {
    value: "hubtel",
    label: "Hubtel",
    badge: "Ghana Telco Clearing",
    fee: "1.5% local MoMo",
    pros: ["Direct Ghana telco rails & fast domestic MoMo clearing", "Optimized for high-volume local merchants"],
    cons: ["Available exclusively for Ghanaian businesses"],
  },
  {
    value: "flutterwave",
    label: "Flutterwave",
    badge: "Pan-African & Global",
    fee: "1.4% local / 3.8% intl",
    pros: ["Supports 30+ African currencies & virtual accounts", "Wide reach for international cards"],
    cons: ["Stricter multi-tier compliance on high volumes"],
  },
  {
    value: "stripe",
    label: "Stripe",
    badge: "International Cards",
    fee: "2.9% + 30¢",
    pros: ["World-class global card support & Apple Pay", "Ideal for international / tourist storefronts"],
    cons: ["No native local mobile money (MoMo) support"],
  },
] as const;

export const SETUP_CATEGORIES = [
  {
    name: "Mini-mart / Grocery",
    icon: ShoppingCart,
    defaults: "Barcode scanning and quick-sale keys on.",
    desc: "Groceries, provisions, household goods",
    value: "supermarket",
  },
  {
    name: "Pharmacy / Chemist",
    icon: Pill,
    defaults: "FEFO batch and expiry tracking switched on. Expired items need a manager override.",
    desc: "Medicines, OTC, health products",
    value: "pharmacy",
  },
  {
    name: "Fashion Boutique",
    icon: Shirt,
    defaults: "Size/colour variants and internal barcode labels on.",
    desc: "Clothing, shoes, accessories",
    value: "fashion",
  },
  {
    name: "Electronics",
    icon: Smartphone,
    defaults: "Serial number capture and warranty notes on.",
    desc: "Phones, gadgets, appliances",
    value: "electronics",
  },
  {
    name: "Campus Vendor",
    icon: GraduationCap,
    defaults: "Lightweight menu and fast cash mode on.",
    desc: "Snacks, stationery, quick bites",
    value: "food",
  },
  {
    name: "Social Media Seller",
    icon: MessageCircle,
    defaults: "WhatsApp/SMS receipt links and mobile camera scanning on. No cash drawer shifts.",
    desc: "Selling on WhatsApp, Instagram, Snapchat",
    value: "general",
  },
] as const;

export const COUNTRY_META: Record<
  string,
  { cur: string; sym: string; ph: string; tax: string; r: string[] }
> = {
  GH: {
    cur: "GHS — Ghana cedi",
    sym: "GHS",
    ph: "+233 24 123 4567",
    tax: "VAT 15% · NHIL 2.5% · GETFund 2.5%",
    r: [
      "Greater Accra",
      "Ashanti",
      "Western",
      "Central",
      "Eastern",
      "Volta",
      "Northern",
      "Upper East",
      "Upper West",
      "Bono",
      "Bono East",
      "Ahafo",
      "Oti",
      "Savannah",
      "North East",
      "Western North",
    ],
  },
  NG: {
    cur: "NGN — Naira",
    sym: "NGN",
    ph: "+234 803 123 4567",
    tax: "VAT 7.5%",
    r: ["Lagos", "Abuja FCT", "Rivers", "Kano", "Oyo", "Delta"],
  },
  KE: {
    cur: "KES — Shilling",
    sym: "KES",
    ph: "+254 712 345 678",
    tax: "VAT 16%",
    r: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"],
  },
};
