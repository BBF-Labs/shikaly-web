"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeftRight,
  Banknote,
  Check,
  Cpu,
  CreditCard,
  Hammer,
  Phone,
  Pill,
  Receipt,
  Shirt,
  ShoppingBasket,
  Store,
  Tag,
  TubeLotion,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import type { ICountry, ICurrency } from "@/interface";
import {
  BUSINESS_CODE_REGEX,
  EASINGS,
  getExchangeRateSummary,
  isNationalPhone,
  ONBOARDING,
  PAYMENT_PROVIDERS,
  PHONE_RULES,
  STAFF_SIZES,
  storeSetupSchema,
  toNationalPhone,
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
  beauty: TubeLotion,
  food: UtensilsCrossed,
  general: Store,
};

/** Which tax preset a country starts on; rates themselves are reviewed in Settings. */
const TAX_PRESETS: Record<string, string> = {
  GH: "GRA VAT with NHIL and GETFund levies",
  NG: "FIRS VAT (7.5%)",
  KE: "KRA VAT (16%)",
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
  /** The signed-in user's account email, for the one-click copy toggle. */
  userEmail?: string | null;
  /** The signed-in user's account phone, for the one-click copy toggle. */
  userPhone?: string | null;
  defaultValues: Pick<StoreSetupValues, "countryCode" | "businessCode"> & {
    currency?: string;
    email?: string;
    phone?: string;
    staffSize?: string;
    taxPricingMode?: "exclusive" | "inclusive";
    paymentCollectionMode?: "manual" | "integrated";
    paymentProvider?: string | null;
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
      <legend className="mb-2 sm:mb-2.5 flex items-start gap-2.5">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-charcoal font-body text-xs font-semibold text-white">
          {step}
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="font-display text-lg leading-tight font-bold text-charcoal">{title}</span>
          {description && <span className="font-body text-xs sm:text-sm text-stone">{description}</span>}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

/** 4-step progressive onboarding wizard: Category, Country/Location, Business details, and Tax/Payments. */
export function StoreSetupForm({
  countries,
  countriesLoading,
  currencies = [],
  currenciesLoading,
  regions,
  regionsLoading,
  currency,
  userEmail,
  userPhone,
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

  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const shouldReduceMotion = useReducedMotion();
  const initialCountryObj = availableCountries.find((item) => item.code === (defaultValues.countryCode ?? "GH"));
  const initialPhone =
    defaultValues.phone ||
    (userPhone ? toNationalPhone(userPhone, initialCountryObj?.dial_code) : "");
  const initialEmail = defaultValues.email || userEmail || "";

  const initialSameAsAccount = Boolean(
    (userEmail || userPhone) &&
    (!userEmail || initialEmail === userEmail) &&
    (!userPhone || initialPhone === toNationalPhone(userPhone, initialCountryObj?.dial_code)),
  );

  const [sameAsAccount, setSameAsAccount] = useState<boolean>(initialSameAsAccount);

  const handleToggleSameAsAccount = (checked: boolean) => {
    setSameAsAccount(checked);
    if (checked) {
      if (userEmail) {
        setValue("email", userEmail, { shouldValidate: true, shouldDirty: true });
        clearErrors("email");
      }
      if (userPhone) {
        const national = toNationalPhone(userPhone, country?.dial_code);
        setValue("phone", national, { shouldValidate: true, shouldDirty: true });
        clearErrors("phone");
      }
    }
  };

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
      phone: initialPhone,
      email: initialEmail,
      currency: initialCurrency,
      staffSize: defaultValues.staffSize ?? "1-5",
      taxPricingMode: defaultValues.taxPricingMode ?? "exclusive",
      paymentCollectionMode: defaultValues.paymentCollectionMode ?? "manual",
      paymentProvider: defaultValues.paymentProvider ?? "paystack",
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
  const email = useWatch({ control, name: "email" }) || "";
  const staffSize = useWatch({ control, name: "staffSize" }) || "1-5";
  const taxPricingMode = useWatch({ control, name: "taxPricingMode" }) || "exclusive";
  const paymentCollectionMode = useWatch({ control, name: "paymentCollectionMode" }) || "manual";
  const paymentProvider = useWatch({ control, name: "paymentProvider" }) || "paystack";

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

  const digitalAddressPattern = country?.digital_address_pattern
    ? new RegExp(country.digital_address_pattern)
    : null;

  const isStep1Complete = Boolean(category);
  const isCityValid = Boolean(city.trim().length >= 1 && !errors.city);
  const isAddressValid = Boolean(
    digitalAddress.trim().length >= 1 &&
      (!digitalAddressPattern || digitalAddressPattern.test(digitalAddress.trim().toUpperCase())) &&
      !errors.digitalAddress,
  );
  const isStep2Complete = Boolean(
    countryCode &&
      countryCode.length === 2 &&
      selectedRegion &&
      isCityValid &&
      isAddressValid,
  );

  const isBusinessCodeValid = Boolean(
    businessCode &&
      businessCode.trim().length >= 3 &&
      BUSINESS_CODE_REGEX.test(businessCode.trim().toUpperCase()) &&
      !errors.businessCode,
  );
  const isPhoneValid = Boolean(
    phone.trim().length >= 1 && isNationalPhone(phone, countryCode) && !errors.phone,
  );
  const isEmailValid = Boolean(
    email.trim().length >= 1 &&
      !errors.email &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
  );
  const isStep3Complete = Boolean(isBusinessCodeValid && isPhoneValid && isEmailValid);

  const isStep4Complete = Boolean(
    selectedCurrency &&
      taxPricingMode &&
      paymentCollectionMode &&
      (paymentCollectionMode !== "integrated" || paymentProvider),
  );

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
      setDirection(1);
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

      const r = getValues("region");
      if (!r) {
        setError("region", {
          type: "manual",
          message: "Choose the region of your main shop",
        });
        return;
      }
      clearErrors("region");

      const ct = getValues("city");
      if (!ct || !ct.trim()) {
        setError("city", {
          type: "manual",
          message: "Enter the city or town of your store",
        });
        return;
      }
      clearErrors("city");

      const da = getValues("digitalAddress");
      const pattern = country?.digital_address_pattern ? new RegExp(country.digital_address_pattern) : null;
      if (!da || !da.trim() || (pattern && !pattern.test(da.trim().toUpperCase()))) {
        setError("digitalAddress", {
          type: "manual",
          message: pattern ? "Use the format GA-123-4567" : "Enter your store address",
        });
        return;
      }
      clearErrors("digitalAddress");
      setDirection(1);
      setStep(3);
    } else if (step === 3) {
      const b = getValues("businessCode");
      if (!b || b.length < 3 || !BUSINESS_CODE_REGEX.test(b.trim().toUpperCase())) {
        setError("businessCode", {
          type: "manual",
          message: "Use 3-20 letters, numbers or dashes",
        });
        return;
      }
      clearErrors("businessCode");

      const ph = getValues("phone");
      if (!ph || !ph.trim() || !isNationalPhone(ph, countryCode)) {
        setError("phone", {
          type: "manual",
          message: "Enter a valid shop phone number",
        });
        return;
      }
      clearErrors("phone");

      const em = getValues("email");
      if (!em || !em.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim())) {
        setError("email", {
          type: "manual",
          message: "Enter a valid shop email address",
        });
        return;
      }
      clearErrors("email");
      setDirection(1);
      setStep(4);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setDirection(-1);
      setStep((prev) => prev - 1);
    }
  };

  const stepVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      transform: shouldReduceMotion
        ? "translateX(0px)"
        : dir > 0
          ? "translateX(16px)"
          : "translateX(-16px)",
    }),
    center: {
      opacity: 1,
      transform: "translateX(0px)",
      transition: {
        duration: 0.22,
        ease: EASINGS.easeOut,
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      transform: shouldReduceMotion
        ? "translateX(0px)"
        : dir > 0
          ? "translateX(-16px)"
          : "translateX(16px)",
      transition: {
        duration: 0.18,
        ease: EASINGS.easeOut,
      },
    }),
  };

  const SETUP_STEPS = [
    { step: 1, title: "Category", full: "What you sell" },
    { step: 2, title: "Country", full: "Where you trade" },
    { step: 3, title: "Business", full: "Business details" },
    { step: 4, title: "Tax & Pay", full: "Tax & payment modes" },
  ] as const;

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col">
        <AuthHeading
          title="Set up your store"
          description="Four quick choices. You can change any of them later in Settings."
        />

        <div className="mt-2.5 mb-4 sm:mt-3 sm:mb-5 flex flex-col gap-1.5">
          <div className="grid grid-cols-4 gap-2">
            {SETUP_STEPS.map((s) => {
              const isDone = s.step < step;
              const isCurrent = s.step === step;
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={!isDone}
                  onClick={() => {
                    if (isDone) {
                      setDirection(s.step > step ? 1 : -1);
                      setStep(s.step);
                    }
                  }}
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
            Step {step} of 4: <span className="font-semibold text-charcoal">{SETUP_STEPS[step - 1].full}</span>
          </p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && step < 4) {
            e.preventDefault();
            if (
              (step === 1 && isStep1Complete) ||
              (step === 2 && isStep2Complete) ||
              (step === 3 && isStep3Complete)
            ) {
              handleNext();
            }
          }
        }}
        className="flex flex-col gap-5 sm:gap-6"
      >
        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={step}
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-col gap-3.5"
            >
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
                        "pressable flex items-start gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-inset outline-none transition-all",
                        active
                          ? "ring-2 ring-inset ring-ember shadow-xs"
                          : "ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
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
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-center justify-between">
                          <span className="font-body text-sm leading-tight font-semibold text-charcoal">
                            {option.label}
                          </span>
                          {active && (
                            <motion.span
                              initial={{ opacity: 0, transform: "scale(0.8)" }}
                              animate={{ opacity: 1, transform: "scale(1)" }}
                              transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                              className="shrink-0 ml-1"
                            >
                              <Check className="size-4 text-ember" />
                            </motion.span>
                          )}
                        </span>
                        <span className="font-body text-xs leading-snug text-stone">{option.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.category && (
                <p className="font-body text-xs text-crimson" role="alert">
                  {errors.category.message}
                </p>
              )}
            </Section>
          )}

          {step === 2 && (
            <Section
              step={2}
              title="Where you trade"
              description="Sets your country, region, city and main store address."
            >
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
                  {currentRegions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="City / town" htmlFor="city" error={errors.city?.message}>
                <TextInput
                  id="city"
                  autoComplete="address-level2"
                  placeholder={CITY_EXAMPLES[countryCode] ?? "e.g. Accra"}
                  invalid={!!errors.city}
                  {...register("city")}
                />
              </FormField>

              <FormField
                label={country?.digital_address_pattern ? "Digital address" : "Store address"}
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

              {countryDetected && (
                <p className="font-body text-xs text-stone">
                  We detected {country?.name ?? "your country"} from your network location.
                </p>
              )}
            </Section>
          )}

          {step === 3 && (
            <Section
              step={3}
              title="Business details"
              description="Your business code, team size and primary contact."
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
                <p className="mt-1 font-body text-[0.6875rem] text-stone">
                  Permanent code for receipts & subdomain (e.g. {businessCode || "MEDPLUS"}.shikaly.com).
                </p>
              </FormField>

              {/* Staff size selection cards in a compact 2-column grid */}
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-xs font-semibold text-charcoal">
                  Staff size
                </span>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Staff size">
                  {STAFF_SIZES.map((option) => {
                    const active = option.value === staffSize;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setValue("staffSize", option.value, { shouldDirty: true })}
                        className={cn(
                          "pressable flex items-center gap-2.5 rounded-xl p-2.5 text-left ring-1 ring-inset outline-none transition-all",
                          active
                            ? "bg-white ring-2 ring-inset ring-ember shadow-xs"
                            : "bg-white ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
                        )}
                      >
                        <div
                          className={cn(
                            "flex size-7 shrink-0 items-center justify-center rounded-lg",
                            active ? "bg-ember text-white" : "bg-sand text-charcoal",
                          )}
                        >
                          <Users className="size-3.5" aria-hidden="true" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-center justify-between">
                            <span className="font-body text-xs font-semibold text-charcoal">
                              {option.label}
                            </span>
                            {active && (
                              <motion.span
                                initial={{ opacity: 0, transform: "scale(0.8)" }}
                                animate={{ opacity: 1, transform: "scale(1)" }}
                                transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                                className="shrink-0 ml-1"
                              >
                                <Check className="size-3 text-ember" />
                              </motion.span>
                            )}
                          </div>
                          <p className="font-body text-[0.6875rem] text-stone leading-tight truncate">
                            {option.hint}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Store contact: Phone & Email in side-by-side columns with unified Same as account toggle */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-body text-xs font-semibold text-charcoal">
                    Store contact
                  </span>
                  {(userEmail || userPhone) && (
                    <label className="flex items-center gap-1.5 cursor-pointer select-none text-stone hover:text-charcoal transition-colors">
                      <input
                        type="checkbox"
                        checked={sameAsAccount}
                        onChange={(e) => handleToggleSameAsAccount(e.target.checked)}
                        className="size-3.5 rounded border-charcoal/20 accent-ember"
                      />
                      <span className="font-body text-xs font-medium">Same as account</span>
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <FormField label="Shop phone" htmlFor="phone" error={errors.phone?.message}>
                    <PhoneInput
                      id="phone"
                      dialCode={country?.dial_code ?? ""}
                      flag={country?.flag}
                      placeholder={phoneRule?.example ?? "Phone number"}
                      invalid={!!errors.phone}
                      {...register("phone")}
                      onChange={(e) => {
                        void register("phone").onChange(e);
                        const national = toNationalPhone(userPhone, country?.dial_code);
                        if (national && e.target.value !== national) {
                          setSameAsAccount(false);
                        }
                      }}
                    />
                  </FormField>

                  <FormField label="Shop email" htmlFor="email" error={errors.email?.message}>
                    <TextInput
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="shop@example.com"
                      invalid={!!errors.email}
                      {...register("email")}
                      onChange={(e) => {
                        void register("email").onChange(e);
                        if (userEmail && e.target.value !== userEmail) {
                          setSameAsAccount(false);
                        }
                      }}
                    />
                  </FormField>
                </div>
                <p className="font-body text-[0.6875rem] text-stone">
                  Used for checkout receipts, order updates, and branch alerts.
                </p>
              </div>
            </Section>
          )}

          {step === 4 && (
            <Section
              step={4}
              title="Tax & payment modes"
              description="Configures statutory tax preferences and operational payment paths."
            >
              {/* Currency selector & live FX card */}
              <div className="rounded-2xl bg-white p-3 sm:p-3.5 ring-1 ring-inset ring-charcoal/10 shadow-[0_1px_2px_rgb(29_30_27/0.03)] flex flex-col gap-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sand text-charcoal">
                      <ArrowLeftRight className="size-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="font-body text-xs font-semibold text-charcoal block">
                        Operating currency
                      </span>
                      <span className="font-body text-[0.6875rem] text-stone">
                        {fxSummary.title}
                      </span>
                    </div>
                  </div>

                  <div className="w-full sm:w-44 shrink-0">
                    <SelectInput
                      id="currency"
                      disabled={currenciesLoading && availableCurrencies.length === 0}
                      invalid={!!errors.currency}
                      className="py-1.5 text-xs font-medium"
                      {...register("currency")}
                    >
                      {availableCurrencies.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.symbol} · {item.code}
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-charcoal/5">
                  <span className="font-body text-[0.6875rem] text-stone font-medium">
                    Statutory tax: <strong className="text-charcoal font-semibold">{TAX_PRESETS[countryCode] ?? "Standard sales tax"}</strong>
                  </span>
                  <span className="font-mono text-[0.6875rem] font-bold px-2 py-0.5 rounded-full bg-sand text-charcoal">
                    {fxSummary.rateBadge}
                  </span>
                </div>
              </div>

              {/* Tax Pricing Mode Selector */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-body text-xs font-semibold text-charcoal">
                    Tax pricing mode
                  </span>
                  <span className="font-body text-[0.6875rem] text-stone">Statutory calculation</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Tax pricing mode">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={taxPricingMode === "exclusive"}
                    onClick={() => setValue("taxPricingMode", "exclusive", { shouldDirty: true })}
                    className={cn(
                      "pressable flex items-start gap-3 rounded-2xl p-3 text-left ring-1 ring-inset outline-none transition-all",
                      taxPricingMode === "exclusive"
                        ? "bg-white ring-2 ring-inset ring-ember shadow-xs"
                        : "bg-white ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl",
                        taxPricingMode === "exclusive" ? "bg-ember text-white" : "bg-sand text-charcoal",
                      )}
                    >
                      <Receipt className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-xs font-semibold text-charcoal">
                          Exclusive of tax
                        </span>
                        {taxPricingMode === "exclusive" && (
                          <motion.span
                            initial={{ opacity: 0, transform: "scale(0.8)" }}
                            animate={{ opacity: 1, transform: "scale(1)" }}
                            transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                          >
                            <Check className="size-3.5 text-ember" />
                          </motion.span>
                        )}
                      </div>
                      <p className="font-body text-[0.6875rem] leading-snug text-stone">
                        Taxes calculated and added at checkout. Catalog shelf prices are net.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={taxPricingMode === "inclusive"}
                    onClick={() => setValue("taxPricingMode", "inclusive", { shouldDirty: true })}
                    className={cn(
                      "pressable flex items-start gap-3 rounded-2xl p-3 text-left ring-1 ring-inset outline-none transition-all",
                      taxPricingMode === "inclusive"
                        ? "bg-white ring-2 ring-inset ring-ember shadow-xs"
                        : "bg-white ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl",
                        taxPricingMode === "inclusive" ? "bg-ember text-white" : "bg-sand text-charcoal",
                      )}
                    >
                      <Tag className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-xs font-semibold text-charcoal">
                          Inclusive of tax
                        </span>
                        {taxPricingMode === "inclusive" && (
                          <motion.span
                            initial={{ opacity: 0, transform: "scale(0.8)" }}
                            animate={{ opacity: 1, transform: "scale(1)" }}
                            transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                          >
                            <Check className="size-3.5 text-ember" />
                          </motion.span>
                        )}
                      </div>
                      <p className="font-body text-[0.6875rem] leading-snug text-stone">
                        Shelf prices include statutory taxes. Tag price is the exact total.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Payment Collection Mode Selector */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-body text-xs font-semibold text-charcoal">
                    Payment collection mode
                  </span>
                  <span className="font-body text-[0.6875rem] text-stone">Till checkout flow</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Payment collection mode">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentCollectionMode === "manual"}
                    onClick={() => setValue("paymentCollectionMode", "manual", { shouldDirty: true })}
                    className={cn(
                      "pressable flex items-start gap-3 rounded-2xl p-3 text-left ring-1 ring-inset outline-none transition-all",
                      paymentCollectionMode === "manual"
                        ? "bg-white ring-2 ring-inset ring-ember shadow-xs"
                        : "bg-white ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl",
                        paymentCollectionMode === "manual" ? "bg-ember text-white" : "bg-sand text-charcoal",
                      )}
                    >
                      <Banknote className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-xs font-semibold text-charcoal">
                          Manual collection
                        </span>
                        {paymentCollectionMode === "manual" && (
                          <motion.span
                            initial={{ opacity: 0, transform: "scale(0.8)" }}
                            animate={{ opacity: 1, transform: "scale(1)" }}
                            transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                          >
                            <Check className="size-3.5 text-ember" />
                          </motion.span>
                        )}
                      </div>
                      <p className="font-body text-[0.6875rem] leading-snug text-stone">
                        Cash & external MoMo prompts with zero setup wait.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentCollectionMode === "integrated"}
                    onClick={() => setValue("paymentCollectionMode", "integrated", { shouldDirty: true })}
                    className={cn(
                      "pressable flex items-start gap-3 rounded-2xl p-3 text-left ring-1 ring-inset outline-none transition-all",
                      paymentCollectionMode === "integrated"
                        ? "bg-white ring-2 ring-inset ring-ember shadow-xs"
                        : "bg-white ring-charcoal/10 hover:ring-charcoal/20 shadow-[0_1px_2px_rgb(29_30_27/0.03)]",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl",
                        paymentCollectionMode === "integrated" ? "bg-ember text-white" : "bg-sand text-charcoal",
                      )}
                    >
                      <CreditCard className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-xs font-semibold text-charcoal">
                          Integrated payments
                        </span>
                        {paymentCollectionMode === "integrated" && (
                          <motion.span
                            initial={{ opacity: 0, transform: "scale(0.8)" }}
                            animate={{ opacity: 1, transform: "scale(1)" }}
                            transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                          >
                            <Check className="size-3.5 text-ember" />
                          </motion.span>
                        )}
                      </div>
                      <p className="font-body text-[0.6875rem] leading-snug text-stone">
                        Automated card & MoMo settlement linked to your provider.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Integrated Payment Provider Selector */}
              <AnimatePresence>
                {paymentCollectionMode === "integrated" && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      transform: shouldReduceMotion ? "translateY(0px)" : "translateY(-8px) scale(0.98)",
                    }}
                    animate={{
                      opacity: 1,
                      transform: "translateY(0px) scale(1)",
                      transition: { duration: 0.2, ease: EASINGS.easeOut },
                    }}
                    exit={{
                      opacity: 0,
                      transform: shouldReduceMotion ? "translateY(0px)" : "translateY(-8px) scale(0.98)",
                      transition: { duration: 0.15, ease: EASINGS.easeOut },
                    }}
                    className="rounded-2xl bg-white p-3 ring-1 ring-inset ring-charcoal/10 shadow-[0_1px_2px_rgb(29_30_27/0.03)] flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-body text-xs font-semibold text-charcoal">
                        Preferred payment provider
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Preferred payment provider">
                      {PAYMENT_PROVIDERS.map((provider) => {
                        const active = provider.value === paymentProvider;
                        return (
                          <button
                            key={provider.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setValue("paymentProvider", provider.value, { shouldDirty: true })}
                            className={cn(
                              "pressable flex flex-col items-start rounded-xl p-2.5 text-left ring-1 ring-inset outline-none transition-all",
                              active
                                ? "bg-ember/10 ring-2 ring-inset ring-ember shadow-xs"
                                : "bg-sand/40 ring-charcoal/10 hover:ring-charcoal/20",
                            )}
                          >
                            <div className="flex w-full items-center justify-between">
                              <span className="font-body text-xs font-semibold text-charcoal">
                                {provider.label}
                              </span>
                              {active && (
                                <motion.span
                                  initial={{ opacity: 0, transform: "scale(0.8)" }}
                                  animate={{ opacity: 1, transform: "scale(1)" }}
                                  transition={{ duration: 0.15, ease: EASINGS.easeOut }}
                                >
                                  <Check className="size-3 text-ember" />
                                </motion.span>
                              )}
                            </div>
                            <span className="mt-0.5 font-body text-[0.625rem] text-stone leading-tight line-clamp-1">
                              {provider.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Section>
          )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer actions with back / continue buttons */}
        <div className="pt-2">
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
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="font-body text-sm font-semibold text-stone hover:text-charcoal transition-colors px-3 py-2 -ml-3"
              >
                ← Back
              </button>
              <PillButton type="button" arrow disabled={!isStep3Complete} onClick={handleNext}>
                Continue
              </PillButton>
            </div>
          )}

          {step === 4 && (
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
                <PillButton type="submit" arrow pending={pending} disabled={!isStep4Complete}>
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
