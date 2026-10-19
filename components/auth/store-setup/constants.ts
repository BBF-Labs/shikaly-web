import {
  GraduationCap,
  MessageCircle,
  Pill,
  Shirt,
  ShoppingCart,
  Smartphone,
  Store,
} from "lucide-react";

import type {
  IBusinessType,
  ICountry,
  ICurrency,
  IPaymentMode,
  IPaymentProviderRef,
  ITaxCode,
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
  businessTypes?: IBusinessType[];
  businessTypesLoading?: boolean;
  taxCodes?: ITaxCode[];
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

export const FALLBACK_BUSINESS_TYPE_ICON = Store;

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
