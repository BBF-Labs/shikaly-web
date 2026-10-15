"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeftRight,
  Cpu,
  Hammer,
  Phone,
  Pill,
  Receipt,
  ShoppingBasket,
  Shirt,
  Sparkles,
  Store,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import type { ICountry, ICurrency } from "@/interface";
import {
  BUSINESS_CODE_REGEX,
  getExchangeRateSummary,
  isNationalPhone,
  ONBOARDING,
  PHONE_RULES,
  storeSetupSchema,
  type StoreSetupValues,
} from "@/lib";
import { cn } from "@/lib/utils";

import { AuthHeading } from "./auth-heading";
import { FormField, TextInput } from "./form-field";
import { RequestErrorBanner } from "./notice-banner";
import { PhoneInput } from "./phone-input";
import { PillButton } from "./pill-button";
import { SelectInput } from "./select-input";

export const DEFAULT_COUNTRIES: ICountry[] = [
  {
    code: "GH",
    name: "Ghana",
    dial_code: "+233",
    currency: "GHS",
    flag: "🇬🇭",
    digital_address_pattern: "^[A-Z]{2}-[0-9]{3,4}-[0-9]{4}$",
  },
  {
    code: "NG",
    name: "Nigeria",
    dial_code: "+234",
    currency: "NGN",
    flag: "🇳🇬",
    digital_address_pattern: null,
  },
  {
    code: "KE",
    name: "Kenya",
    dial_code: "+254",
    currency: "KES",
    flag: "🇰🇪",
    digital_address_pattern: null,
  },
];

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

export const DEFAULT_REGIONS: Record<string, string[]> = {
  GH: [
    "Greater Accra",
    "Ashanti",
    "Central",
    "Eastern",
    "Western",
    "Volta",
    "Northern",
    "Upper East",
    "Upper West",
    "Bono",
    "Bono East",
    "Ahafo",
    "Western North",
    "Oti",
    "Savannah",
    "North East",
  ],
  NG: ["Lagos", "Abuja (FCT)", "Kano", "Rivers", "Oyo"],
  KE: ["Nairobi", "Mombasa", "Kisumu", "Nakuru"],
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  pharmacy: Pill,
  supermarket: ShoppingBasket,
  fashion: Shirt,
  electronics: Cpu,
  hardware: Hammer,
  beauty: Sparkles,
  food: UtensilsCrossed,
  general: Store,
};

/** Which tax preset a country starts on; rates themselves are reviewed in Settings. */
const TAX_PRESETS: Record<string, string> = {
  GH: "GRA VAT with NHIL and GETFund levies",
  NG: "FIRS VAT",
  KE: "KRA VAT",
};

const CITY_EXAMPLES: Record<string, string> = {
  GH: "e.g. Accra or Kumasi",
  NG: "e.g. Lagos or Abuja",
  KE: "e.g. Nairobi or Mombasa",
};

export interface StoreSetupFormProps {
  countries: ICountry[];
  countriesLoading?: boolean;
  currencies?: ICurrency[];
  currenciesLoading?: boolean;
  /** Regions of the chosen country. */
  regions: string[];
  regionsLoading?: boolean;
  /** The country's currency, for the "what this sets" summary. */
  currency?: ICurrency | null;
  defaultValues: Pick<StoreSetupValues, "countryCode" | "businessCode"> & {
    currency?: string;
  };
  /** True when the default country came from the visitor's location rather than the fallback. */
  countryDetected?: boolean;
  onCountryChange: (countryCode: string) => void;
  onSubmit: (values: StoreSetupValues) => void;
  pending?: boolean;
  error?: { title: string; messages: string[] } | null;
  fieldErrors?: Partial<Record<keyof StoreSetupValues, string>>;
}

function Section({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2.5 sm:mb-3 flex items-start gap-2.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-charcoal font-body text-xs font-semibold text-white">
          {step}
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="font-display text-lg leading-tight font-bold text-charcoal">{title}</span>
          {description && <span className="font-body text-sm text-stone">{description}</span>}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

/** Sign-up step 3: country and its defaults, the business code, what's sold and the main branch. */
export function StoreSetupForm({
  countries,
  countriesLoading,
  currencies = [],
  currenciesLoading,
  regions,
  regionsLoading,
  currency,
  defaultValues,
  countryDetected,
  onCountryChange,
  onSubmit,
  pending,
  error,
  fieldErrors,
}: StoreSetupFormProps) {
  const availableCountries = countries.length > 0 ? countries : DEFAULT_COUNTRIES;
  const availableCurrencies = currencies.length > 0 ? currencies : DEFAULT_CURRENCIES;
  const availableRegions = regions.length > 0 ? regions : (DEFAULT_REGIONS[defaultValues.countryCode] ?? []);

  const [step, setStep] = useState<number>(1);

  // The digital-address pattern and phone rules follow the chosen country, so the schema does too.
  const resolver: Resolver<StoreSetupValues> = (values, context, options) => {
    const country = availableCountries.find((item) => item.code === values.countryCode);
    return zodResolver(
      storeSetupSchema({
        countryCode: values.countryCode,
        digitalAddressPattern: country?.digital_address_pattern,
      }),
    )(values, context, options);
  };

  const initialCurrency =
    defaultValues.currency ??
    availableCountries.find((item) => item.code === defaultValues.countryCode)?.currency ??
    "GHS";

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    setValue,
    control,
    getFieldState,
    formState: { errors },
  } = useForm<StoreSetupValues>({
    resolver,
    defaultValues: {
      category: "",
      region: "",
      city: "",
      digitalAddress: "",
      phone: "",
      currency: initialCurrency,
      ...defaultValues,
    },
  });

  const countryCode = useWatch({ control, name: "countryCode" }) || defaultValues.countryCode;
  const selectedCurrency = useWatch({ control, name: "currency" }) || initialCurrency;
  const selectedRegion = useWatch({ control, name: "region" }) || "";
  const category = useWatch({ control, name: "category" });
  const businessCode = useWatch({ control, name: "businessCode" }) || "";
  const city = useWatch({ control, name: "city" }) || "";
  const digitalAddress = useWatch({ control, name: "digitalAddress" }) || "";
  const phone = useWatch({ control, name: "phone" }) || "";

  const country =
    availableCountries.find((item) => item.code === countryCode) ??
    availableCountries[0];
  const phoneRule = PHONE_RULES[countryCode];
  const currentRegions = regions.length > 0 ? regions : (DEFAULT_REGIONS[countryCode] ?? []);

  const fxSummary = getExchangeRateSummary(
    selectedCurrency,
    country?.currency ?? "GHS",
    selectedRegion,
    country?.name,
  );

  const isStep1Complete = Boolean(category);
  const isStep2Complete = Boolean(
    countryCode && countryCode.length === 2 && selectedCurrency && selectedRegion,
  );
  const digitalAddressPattern = country?.digital_address_pattern
    ? new RegExp(country.digital_address_pattern)
    : null;
  const isBusinessCodeValid = Boolean(
    businessCode && BUSINESS_CODE_REGEX.test(businessCode.trim().toUpperCase()),
  );
  const isDigitalAddressValid =
    !digitalAddress ||
    !digitalAddressPattern ||
    digitalAddressPattern.test(digitalAddress.trim().toUpperCase());
  const isPhoneValid = !phone || isNationalPhone(phone, countryCode);
  const isStep3Complete = isBusinessCodeValid && isDigitalAddressValid && isPhoneValid;

  // Later defaults (the detected country, the suggested code) fill fields the person hasn't touched.
  useEffect(() => {
    if (!getFieldState("countryCode").isDirty) setValue("countryCode", defaultValues.countryCode);
    if (!getFieldState("businessCode").isDirty) setValue("businessCode", defaultValues.businessCode);
    if (!getFieldState("currency").isDirty && defaultValues.currency) {
      setValue("currency", defaultValues.currency);
    }
  }, [defaultValues.countryCode, defaultValues.businessCode, defaultValues.currency, getFieldState, setValue]);

  useEffect(() => {
    if (!fieldErrors) return;
    for (const [field, message] of Object.entries(fieldErrors)) {
      if (message) setError(field as keyof StoreSetupValues, { type: "server", message });
    }
  }, [fieldErrors, setError]);

  const countryField = register("countryCode");

  const handleNext = () => {
    if (step === 1) {
      const cat = getValues("category");
      if (!cat) {
        setError("category", {
          type: "manual",
          message: "Choose what you sell",
        });
        return;
      }
      clearErrors("category");
      setStep(2);
    } else if (step === 2) {
      const c = getValues("countryCode");
      if (!c || c.length !== 2) {
        setError("countryCode", {
          type: "manual",
          message: "Choose a country",
        });
        return;
      }
      clearErrors("countryCode");

      const curr = getValues("currency");
      if (!curr) {
        setError("currency", {
          type: "manual",
          message: "Choose a currency",
        });
        return;
      }
      clearErrors("currency");

      const r = getValues("region");
      if (!r) {
        setError("region", {
          type: "manual",
          message: "Choose the region of your main shop",
        });
        return;
      }
      clearErrors("region");
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const SETUP_STEPS = [
    { step: 1, title: "Category", full: "What you sell" },
    { step: 2, title: "Country", full: "Where you trade" },
    { step: 3, title: "Business", full: "Business details" },
  ] as const;

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="shrink-0 flex flex-col">
        <AuthHeading
          title="Set up your store"
          description="Three quick choices. You can change any of them later in Settings."
        />

        <div className="mt-2.5 mb-2.5 sm:mt-3 sm:mb-3 flex flex-col gap-1.5">
          <div className="grid grid-cols-3 gap-2">
            {SETUP_STEPS.map((s) => {
              const isDone = s.step < step;
              const isCurrent = s.step === step;
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={!isDone}
                  onClick={() => isDone && setStep(s.step)}
                  className={cn(
                    "group flex flex-col gap-1.5 text-left transition-all",
                    isDone ? "cursor-pointer" : "cursor-default",
                  )}
                >
                  <div
                    className={cn(
                      "h-1.5 w-full rounded-full transition-all duration-300",
                      isDone
                        ? "bg-forest"
                        : isCurrent
                          ? "bg-charcoal"
                          : "bg-charcoal/10",
                    )}
                  />
                  <span
                    className={cn(
                      "hidden sm:inline font-body text-xs font-medium transition-colors",
                      isDone
                        ? "text-stone hover:text-charcoal"
                        : isCurrent
                          ? "font-semibold text-charcoal"
                          : "text-stone/60",
                    )}
                  >
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="font-body text-xs text-stone sm:hidden">
            Step {step} of 3: <span className="font-semibold text-charcoal">{SETUP_STEPS[step - 1].full}</span>
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && step < 3) {
            e.preventDefault();
            if ((step === 1 && isStep1Complete) || (step === 2 && isStep2Complete)) {
              handleNext();
            }
          }
        }}
        className="flex flex-1 flex-col justify-between gap-3.5 sm:gap-4 min-h-0"
      >
        <div className="flex flex-1 flex-col justify-center py-1 sm:py-2">
          {step === 1 && (
            <Section step={1} title="What you sell" description="We'll switch on the right tools for it.">
              <div
                role="radiogroup"
                aria-label="What you sell"
                aria-invalid={!!errors.category || undefined}
                className="grid grid-cols-2 gap-2.5"
              >
                {ONBOARDING.CATEGORIES.map((option) => {
                  const Icon = CATEGORY_ICONS[option.value] ?? Store;
                  const active = option.value === category;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setValue("category", option.value, { shouldValidate: true, shouldDirty: true });
                        clearErrors("category");
                      }}
                      className={cn(
                        "pressable flex items-start gap-3 rounded-2xl bg-white p-3 text-left ring-1 outline-none focus-visible:ring-2 focus-visible:ring-ember",
                        active ? "ring-2 ring-ember shadow-xs" : "ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4.5",
                          active ? "bg-ember text-white" : "bg-sand text-charcoal",
                        )}
                      >
                        <Icon aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-body text-sm leading-tight font-semibold text-charcoal">
                          {option.label}
                        </span>
                        <span className="font-body text-xs leading-snug text-stone">{option.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.category && (
                <p className="font-body text-xs text-alert-ink sm:text-sm">{errors.category.message}</p>
              )}
            </Section>
          )}

          {step === 2 && (
            <Section
              step={2}
              title="Where you trade"
              description="Sets your country, currency, region and tax preset."
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <FormField label="Country" htmlFor="countryCode" error={errors.countryCode?.message}>
                  <SelectInput
                    id="countryCode"
                    disabled={countriesLoading && availableCountries.length === 0}
                    invalid={!!errors.countryCode}
                    {...countryField}
                    onChange={(event) => {
                      const newCountry = event.target.value;
                      void countryField.onChange(event);
                      setValue("region", "");
                      const match = availableCountries.find((item) => item.code === newCountry);
                      if (match?.currency) {
                        setValue("currency", match.currency, { shouldValidate: true, shouldDirty: true });
                        clearErrors("currency");
                      }
                      onCountryChange(newCountry);
                    }}
                  >
                    {availableCountries.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.flag ? `${item.flag}  ` : ""}
                        {item.name}
                      </option>
                    ))}
                  </SelectInput>
                </FormField>

                <FormField label="Currency" htmlFor="currency" error={errors.currency?.message}>
                  <SelectInput
                    id="currency"
                    disabled={currenciesLoading && availableCurrencies.length === 0}
                    invalid={!!errors.currency}
                    {...register("currency")}
                  >
                    {availableCurrencies.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.symbol} · {item.name} ({item.code})
                      </option>
                    ))}
                  </SelectInput>
                </FormField>
              </div>

              <FormField label="Region" htmlFor="region" error={errors.region?.message}>
                <SelectInput
                  id="region"
                  disabled={regionsLoading && currentRegions.length === 0}
                  invalid={!!errors.region}
                  {...register("region")}
                >
                  <option value="" disabled>
                    {regionsLoading && currentRegions.length === 0 ? "Loading regions…" : "Choose a region"}
                  </option>
                  {currentRegions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              {/* Regional defaults & live exchange rate card */}
              <div
                className={cn(
                  "rounded-2xl p-3 sm:p-3.5 transition-colors ring-1",
                  fxSummary.isDomestic
                    ? "bg-white ring-charcoal/10 shadow-[0_1px_2px_rgb(29_30_27/0.03)]"
                    : "bg-ember/5 ring-ember/20",
                )}
              >
                {/* Benchmark FX rate & settlement note */}
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                      fxSummary.isDomestic ? "bg-sand text-charcoal" : "bg-ember text-white",
                    )}
                  >
                    <ArrowLeftRight className="size-4 sm:size-4.5" aria-hidden="true" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-body text-xs font-semibold text-charcoal">
                        {fxSummary.title}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-xs font-bold px-2 py-0.5 rounded-full",
                          fxSummary.isDomestic
                            ? "bg-sand text-charcoal"
                            : "bg-ember/15 text-ember-dark",
                        )}
                      >
                        {fxSummary.rateBadge}
                      </span>
                    </div>
                    <p className="font-body text-xs leading-relaxed text-stone">
                      {fxSummary.description}
                    </p>
                  </div>
                </div>

                {/* Subtle divider */}
                <div className="my-3 h-px bg-charcoal/5" />

                {/* Country presets (tax and phone format) */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sand/70 text-charcoal mt-0.5">
                      <Receipt className="size-3.5 text-stone" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-body text-[0.6875rem] font-semibold tracking-wider text-stone uppercase">
                        Tax preset
                      </span>
                      <span className="font-body text-xs font-medium text-charcoal leading-snug break-words">
                        {TAX_PRESETS[countryCode] ?? "Add rates in Settings"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sand/70 text-charcoal mt-0.5">
                      <Phone className="size-3.5 text-stone" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-body text-[0.6875rem] font-semibold tracking-wider text-stone uppercase">
                        Phone format
                      </span>
                      <span className="font-mono text-xs font-semibold text-charcoal leading-snug">
                        {country?.dial_code
                          ? `${country.dial_code} ${phoneRule?.example ?? ""}`.trim()
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {countryDetected && (
                <p className="-mt-1 font-body text-xs text-stone">
                  We picked {country?.name ?? "your country"} from your location.
                </p>
              )}
            </Section>
          )}

          {step === 3 && (
            <Section
              step={3}
              title="Business details"
              description="Your business code, location and contact details for shop devices and receipts."
            >
              <FormField label="Business code" htmlFor="businessCode" error={errors.businessCode?.message}>
                <TextInput
                  id="businessCode"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={20}
                  placeholder="MEDPLUS"
                  invalid={!!errors.businessCode}
                  className="font-display text-base sm:text-lg font-bold tracking-[0.12em] uppercase"
                  {...register("businessCode", {
                    setValueAs: (value: string) => value.toUpperCase().replace(/\s+/g, ""),
                  })}
                />
              </FormField>

              <FormField label="City / town (optional)" htmlFor="city" error={errors.city?.message}>
                <TextInput
                  id="city"
                  autoComplete="address-level2"
                  placeholder={CITY_EXAMPLES[countryCode] ?? "e.g. Accra"}
                  invalid={!!errors.city}
                  {...register("city")}
                />
              </FormField>

              <FormField
                label={country?.digital_address_pattern ? "Digital address (optional)" : "Street address (optional)"}
                htmlFor="digitalAddress"
                error={errors.digitalAddress?.message}
              >
                <TextInput
                  id="digitalAddress"
                  autoCapitalize="characters"
                  autoComplete="street-address"
                  spellCheck={false}
                  placeholder={country?.digital_address_pattern ? "GA-183-9021" : "e.g. 12 Main St"}
                  invalid={!!errors.digitalAddress}
                  className={country?.digital_address_pattern ? "uppercase" : undefined}
                  {...register("digitalAddress")}
                />
              </FormField>

              <FormField label="Shop phone (optional)" htmlFor="phone" error={errors.phone?.message}>
                <PhoneInput
                  id="phone"
                  dialCode={country?.dial_code ?? ""}
                  flag={country?.flag}
                  placeholder={phoneRule?.example ?? "Phone number"}
                  invalid={!!errors.phone}
                  {...register("phone")}
                />
              </FormField>
            </Section>
          )}
        </div>

        {/* Footer actions pinned at bottom */}
        <div className="shrink-0 pt-2">
          {step === 1 && (
            <PillButton
              type="button"
              arrow
              disabled={!isStep1Complete}
              onClick={handleNext}
              className="w-full"
            >
              Continue
            </PillButton>
          )}

          {step === 2 && (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="font-body text-sm font-semibold text-stone hover:text-charcoal transition-colors px-3 py-2 -ml-3"
              >
                ← Back
              </button>
              <PillButton type="button" arrow disabled={!isStep2Complete} onClick={handleNext}>
                Continue
              </PillButton>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-3">
              <RequestErrorBanner error={error} />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  className="font-body text-sm font-semibold text-stone hover:text-charcoal transition-colors px-3 py-2 -ml-3"
                >
                  ← Back
                </button>
                <PillButton type="submit" arrow pending={pending} disabled={!isStep3Complete}>
                  Open my dashboard
                </PillButton>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
