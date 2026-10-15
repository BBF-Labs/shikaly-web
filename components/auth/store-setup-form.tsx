"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowLeftRight,
  Banknote,
  Check,
  ChevronDown,
  GraduationCap,
  Loader2,
  MapPin,
  MessageCircle,
  Pill,
  Receipt,
  Shirt,
  ShoppingCart,
  Smartphone,
  Users,
  X,
  Zap,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import { ShikalyLogo } from "@/components/brand/shikaly-logo";
import type { ICountry, ICurrency } from "@/interface";
import {
  BUSINESS_CODE_REGEX,
  CURRENCY_SYMBOLS,
  EASINGS,
  getExchangeRateSummary,
  getStatutoryTax,
  isNationalPhone,
  ONBOARDING,
  PAYMENT_PROVIDERS,
  PHONE_RULES,
  slugifyBusinessCode,
  STAFF_SIZES,
  storeSetupSchema,
  toNationalPhone,
  type StoreSetupValues,
} from "@/lib";
import { cn } from "@/lib/utils";

import { RequestErrorBanner } from "./notice-banner";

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
      "Daily automated payout sweeps directly to bank or MoMo",
      "Eliminates fake SMS & cashier fraud completely",
    ],
    cons: [
      "Requires business KYC documentation to activate",
      "Standard gateway transaction fee (~1.95%)",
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


export interface StoreSetupFormProps {
  businessName?: string;
  countries: ICountry[];
  countriesLoading?: boolean;
  currencies?: ICurrency[];
  currenciesLoading?: boolean;
  regions: string[];
  regionsLoading?: boolean;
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

export function StoreSetupForm({
  businessName = "MedPlus Pharmacy",
  countries,
  countriesLoading,
  currencies = [],
  regions,
  regionsLoading,
  currency: initialCurrency,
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
  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const [isMain, setIsMain] = useState<boolean>(true);
  const shouldReduceMotion = useReducedMotion();

  const availableCountries = useMemo(() => {
    if (countries.length > 0) return countries;
    return [
      { code: "GH", name: "Ghana", dial_code: "+233", currency: "GHS", flag: "", digital_address_pattern: "^[A-Z]{2}-[0-9]{3,4}-[0-9]{4}$" },
      { code: "NG", name: "Nigeria", dial_code: "+234", currency: "NGN", flag: "", digital_address_pattern: null },
      { code: "KE", name: "Kenya", dial_code: "+254", currency: "KES", flag: "", digital_address_pattern: null },
    ];
  }, [countries]);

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

  const resolver: Resolver<StoreSetupValues> = (values, context, options) => {
    const selectedCountry = availableCountries.find((item) => item.code === values.countryCode);
    const schema = storeSetupSchema({
      countryCode: values.countryCode,
      digitalAddressPattern: selectedCountry?.digital_address_pattern,
      optionalDigitalAddress: true,
    });
    return zodResolver(schema)(values, context, options);
  };

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    getValues,
    getFieldState,
    control,
    formState: { errors },
  } = useForm<StoreSetupValues>({
    resolver,
    defaultValues: {
      category: defaultValues.category || "pharmacy",
      countryCode: defaultValues.countryCode || "GH",
      region: defaultValues.region || "Greater Accra",
      currency: defaultValues.currency || initialCurrency?.code || "GHS",
      businessName: defaultValues.businessName || businessName || "MedPlus Pharmacy",
      businessCode: defaultValues.businessCode || slugifyBusinessCode(businessName || "MEDPLUS"),
      staffSize: defaultValues.staffSize || "1-5",
      digitalAddress: defaultValues.digitalAddress || "",
      mainBranchName: defaultValues.mainBranchName || `${businessName || "Osu"} Main Branch`,
      taxPricingMode: defaultValues.taxPricingMode || "inclusive",
      paymentCollectionMode: defaultValues.paymentCollectionMode || "manual",
      paymentProvider: defaultValues.paymentProvider || "paystack",
      vatRegistered: false,
      email: initialEmail || "shop@example.com",
      phone: initialPhone || "241234567",
      city: defaultValues.city || "Accra",
    },
    mode: "onTouched",
  });

  const category = useWatch({ control, name: "category" }) || "pharmacy";
  const countryCode = useWatch({ control, name: "countryCode" }) || "GH";
  const currentRegion = useWatch({ control, name: "region" }) || "Greater Accra";
  const selectedCurrency = useWatch({ control, name: "currency" }) || initialCurrency?.code || "GHS";
  const taxPricingMode = useWatch({ control, name: "taxPricingMode" }) || "inclusive";
  const paymentCollectionMode = useWatch({ control, name: "paymentCollectionMode" }) || "manual";
  const paymentProvider = useWatch({ control, name: "paymentProvider" }) || "paystack";
  const vatRegistered = useWatch({ control, name: "vatRegistered" }) || false;
  const currentBusinessName = useWatch({ control, name: "businessName" }) || businessName;
  const businessCode = useWatch({ control, name: "businessCode" });
  const staffSize = useWatch({ control, name: "staffSize" }) || "1-5";
  const currentCity = useWatch({ control, name: "city" });

  const currentCountryObj = availableCountries.find((item) => item.code === countryCode);
  const countryMeta = COUNTRY_META[countryCode] ?? COUNTRY_META.GH;
  const phoneRule = PHONE_RULES[countryCode];
  const availableRegionList = regions.length > 0 ? regions : countryMeta.r;

  const availableCurrencies = useMemo(() => {
    if (currencies && currencies.length > 0) return currencies;
    return DEFAULT_CURRENCIES;
  }, [currencies]);

  const currentStatutoryTax = getStatutoryTax(
    selectedCurrency,
    selectedCurrency === currentCountryObj?.currency
      ? countryMeta.tax
      : "Standard 0% / Tax exempt",
  );

  const fxSummary = getExchangeRateSummary(
    selectedCurrency,
    currentCountryObj?.currency ?? "GHS",
    currentRegion,
    currentCountryObj?.name,
  );

  const handleToggleSameAsAccount = (checked: boolean) => {
    setSameAsAccount(checked);
    if (checked) {
      if (userEmail) {
        setValue("email", userEmail, { shouldValidate: true, shouldDirty: true });
        clearErrors("email");
      }
      if (userPhone) {
        const national = toNationalPhone(userPhone, currentCountryObj?.dial_code);
        setValue("phone", national, { shouldValidate: true, shouldDirty: true });
        clearErrors("phone");
      }
    }
  };

  useEffect(() => {
    if (!getFieldState("businessCode").isDirty && currentBusinessName) {
      setValue("businessCode", slugifyBusinessCode(currentBusinessName));
    }
  }, [currentBusinessName, getFieldState, setValue]);

  useEffect(() => {
    if (!getFieldState("mainBranchName").isDirty) {
      const prefix = currentCity?.trim() || currentBusinessName?.trim() || "Main";
      setValue("mainBranchName", `${prefix} Branch`);
    }
  }, [currentCity, currentBusinessName, getFieldState, setValue]);

  useEffect(() => {
    if (!fieldErrors) return;
    for (const [field, message] of Object.entries(fieldErrors)) {
      if (message) setError(field as keyof StoreSetupValues, { type: "server", message });
    }
  }, [fieldErrors, setError]);

  const handleNext = () => {
    if (step === 1) {
      if (!getValues("category")) {
        setError("category", { type: "manual", message: "Choose what kind of business you run" });
        return;
      }
      clearErrors("category");
      setDirection(1);
      setStep(2);
    } else if (step === 2) {
      if (!getValues("countryCode")) {
        setError("countryCode", { type: "manual", message: "Select a country" });
        return;
      }
      if (!getValues("region")) {
        setError("region", { type: "manual", message: "Select a region" });
        return;
      }
      if (!getValues("currency")) {
        setError("currency", { type: "manual", message: "Select an operating currency" });
        return;
      }
      clearErrors(["countryCode", "region", "currency"]);
      setDirection(1);
      setStep(3);
    } else if (step === 3) {
      const bc = getValues("businessCode");
      if (!bc || !BUSINESS_CODE_REGEX.test(bc.trim())) {
        setError("businessCode", {
          type: "manual",
          message: "Use 3-20 capital letters, numbers, or dashes",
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
      clearErrors(["businessCode", "phone", "email"]);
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
      x: shouldReduceMotion ? 0 : dir > 0 ? 20 : -20,
    }),
    center: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.2, ease: EASINGS.easeOut },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: shouldReduceMotion ? 0 : dir > 0 ? -20 : 20,
      transition: { duration: 0.15, ease: EASINGS.easeOut },
    }),
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#10251b] flex flex-col font-sans selection:bg-[#f15a24]/20 selection:text-[#f15a24]">
      {/* Top Header with Shikaly Logo */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#e6e2db] bg-[#faf7f2]">
        <ShikalyLogo size="md" />
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#f1eee8] text-[#3f4a45]">
          {currentBusinessName || businessName}
        </span>
      </header>

      {/* Progress & Step Indicator - with top back button on steps > 1 */}
      <div className="max-w-2xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-10 flex items-center gap-3 sm:gap-4">
        {step > 1 && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="Previous step"
            className="size-8 sm:size-9 rounded-xl grid place-items-center text-[#10251b] hover:bg-[#e6e2db] transition-colors shrink-0 -ml-2 cursor-pointer"
          >
            <ArrowLeft className="size-4 sm:size-5 stroke-[2.5]" />
          </button>
        )}
        <div className="flex gap-1.5 flex-1 h-1.5 rounded-full overflow-hidden">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={cn(
                "flex-1 h-full rounded-full transition-colors duration-250",
                s <= step ? "bg-[#10251b]" : "bg-[#e6e2db]"
              )}
            />
          ))}
        </div>
        <span className="text-xs text-[#6b7570] shrink-0 font-medium select-none">
          <b className="font-bold text-[#10251b]">{step}</b> of 4
        </span>
      </div>

      {/* Main Content Form */}
      <main className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && step < 4) {
              e.preventDefault();
              handleNext();
            }
          }}
        >
          <RequestErrorBanner error={error} className="mb-6" />

          <div className="relative">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={step}
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {/* STEP 1: What kind of business do you run? */}
                {step === 1 && (
                  <section>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
                      What kind of business do you run?
                    </h1>
                    <p className="text-sm sm:text-base text-[#6b7570] mb-7 leading-normal">
                      We&apos;ll switch on the right defaults. You can change this later.
                    </p>

                    <div className="flex flex-col gap-3" role="radiogroup" aria-label="Business kind">
                      {SETUP_CATEGORIES.map((catItem) => {
                        const isSelected = category === catItem.value;
                        const CatIcon = catItem.icon;
                        return (
                          <button
                            key={catItem.value}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => {
                              setValue("category", catItem.value, { shouldValidate: true, shouldDirty: true });
                              clearErrors("category");
                            }}
                            className={cn(
                              "w-full text-left rounded-xl sm:rounded-2xl p-3.5 sm:p-4 cursor-pointer transition-all flex flex-col border-[1.5px]",
                              isSelected
                                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_#f15a24]"
                                : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                            )}
                          >
                            <div className="flex items-center gap-3 sm:gap-4 w-full">
                              <span
                                className={cn(
                                  "size-9 sm:size-10 rounded-xl grid place-items-center shrink-0 transition-colors",
                                  isSelected ? "bg-[#f15a24] text-white" : "bg-[#f1eee8] text-[#10251b]"
                                )}
                              >
                                <CatIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2]" />
                              </span>
                              <span className="flex-1 min-w-0">
                                <b className="block font-bold text-sm sm:text-base leading-tight mb-0.5">{catItem.name}</b>
                                <p
                                  className={cn(
                                    "text-xs leading-normal",
                                    isSelected ? "text-[#cfe0d6]" : "text-[#6b7570]"
                                  )}
                                >
                                  {catItem.desc}
                                </p>
                              </span>
                              <span
                                className={cn(
                                  "size-5 sm:size-5.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                                  isSelected
                                    ? "bg-[#f15a24] border-[#f15a24] text-white"
                                    : "border-[#d9d5ce] text-transparent"
                                )}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </span>
                            </div>

                            {/* Defaults applied section inside the card - natural inline flow on mobile */}
                            {isSelected && (
                              <p className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-white/20 text-xs text-[#cfe0d6] leading-relaxed w-full">
                                <strong className="font-bold text-white mr-1.5">Defaults applied:</strong>
                                <span>{catItem.defaults}</span>
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {errors.category && (
                      <p className="mt-2 text-xs font-semibold text-[#c0392b]">
                        {errors.category.message}
                      </p>
                    )}
                  </section>
                )}

                {/* STEP 2: Where do you operate? */}
                {step === 2 && (
                  <section>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
                      Where do you operate?
                    </h1>
                    <p className="text-sm sm:text-base text-[#6b7570] mb-7 flex items-center gap-2 flex-wrap">
                      <span>Detected from your connection.</span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#d9f2e3] text-[#1d7a4c]">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{currentCountryObj?.name ?? "Ghana"} detected</span>
                      </span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#10251b]" htmlFor="country-select">
                          Country
                        </label>
                        <div className="relative">
                          <select
                            id="country-select"
                            className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b] appearance-none"
                            {...register("countryCode")}
                            onChange={(e) => {
                              const code = e.target.value;
                              setValue("countryCode", code, { shouldValidate: true });
                              const meta = COUNTRY_META[code] ?? COUNTRY_META.GH;
                              setValue("region", meta.r[0] || "");
                              const targetCountry = availableCountries.find((item) => item.code === code);
                              const targetCurrency = targetCountry?.currency || meta.sym;
                              setValue("currency", targetCurrency, { shouldValidate: true });
                              onCountryChange(code);
                            }}
                          >
                            {availableCountries.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6b7570] pointer-events-none" />
                        </div>
                        {errors.countryCode && (
                          <p className="text-xs font-semibold text-[#c0392b]">{errors.countryCode.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#10251b]" htmlFor="region-select">
                          Region
                        </label>
                        <div className="relative">
                          <select
                            id="region-select"
                            className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b] appearance-none"
                            {...register("region")}
                          >
                            {availableRegionList.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6b7570] pointer-events-none" />
                        </div>
                        {errors.region && (
                          <p className="text-xs font-semibold text-[#c0392b]">{errors.region.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#10251b]" htmlFor="currency-select">
                          Operating currency
                        </label>
                        <div className="relative">
                          <select
                            id="currency-select"
                            className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b] appearance-none"
                            {...register("currency")}
                          >
                            {availableCurrencies.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.symbol} · {c.code} — {c.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6b7570] pointer-events-none" />
                        </div>
                        {errors.currency && (
                          <p className="text-xs font-semibold text-[#c0392b]">{errors.currency.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#10251b]" htmlFor="city-input">
                          City / town
                        </label>
                        <input
                          id="city-input"
                          placeholder={CITY_EXAMPLES[countryCode] ?? "e.g. Accra"}
                          className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
                          {...register("city")}
                        />
                        {errors.city && (
                          <p className="text-xs font-semibold text-[#c0392b]">{errors.city.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label className="text-xs font-bold text-[#10251b]" htmlFor="digital-addr-input">
                          {currentCountryObj?.digital_address_pattern ? "Digital address (optional)" : "Store address (optional)"}
                        </label>
                        <input
                          id="digital-addr-input"
                          placeholder={currentCountryObj?.digital_address_pattern ? "GA-123-4567" : "e.g. 12 Main St"}
                          className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
                          {...register("digitalAddress")}
                        />
                        {errors.digitalAddress && (
                          <p className="text-xs font-semibold text-[#c0392b]">{errors.digitalAddress.message}</p>
                        )}
                      </div>
                    </div>

                    {/* Operative VAT & Price Card - spacious uncrowded financial defaults */}
                    <div className="rounded-xl sm:rounded-2xl bg-[#082a1a] text-white border-[1.5px] border-[#10251b] shadow-[4px_4px_0_#f15a24] p-4 sm:p-5 mt-5 flex flex-col gap-4">
                      {/* Top Row: Shelf Price on left, Statutory Tax on right */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span className="size-10 sm:size-11 rounded-xl bg-[#f15a24] text-white grid place-items-center shrink-0">
                            <Receipt className="w-5 h-5 stroke-[2]" />
                          </span>
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[#cfe0d6] text-xs font-medium">Preview shelf price</span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white border border-white/20">
                                {selectedCurrency}
                              </span>
                            </div>
                            <div className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                              {CURRENCY_SYMBOLS[selectedCurrency] ?? selectedCurrency} 25.00
                            </div>
                          </div>
                        </div>

                        {/* Statutory Tax Box - updates dynamically with currency */}
                        <div className="bg-black/30 border border-white/10 rounded-xl px-3.5 py-2.5 flex flex-col gap-1 sm:min-w-[210px] sm:text-right">
                          <div className="flex sm:justify-end items-center gap-2">
                            <span className="text-[11px] font-medium text-[#cfe0d6]">
                              Statutory tax defaults
                            </span>
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#f15a24]/20 text-[#f15a24] border border-[#f15a24]/30">
                              {selectedCurrency}
                            </span>
                          </div>
                          <div className="font-bold text-sm sm:text-base text-white tracking-tight">
                            {currentStatutoryTax}
                          </div>
                        </div>
                      </div>

                      {/* Bottom Section: Dedicated Exchange Rate and Regional Settlement */}
                      <div className="pt-3.5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-xs bg-black/30 border border-white/15 text-white px-2.5 py-1 rounded-lg shrink-0">
                            <ArrowLeftRight className="size-3 text-[#f15a24]" />
                            {fxSummary.rateBadge}
                          </span>
                          <span className="text-[#cfe0d6] leading-normal">
                            {fxSummary.isDomestic
                              ? `Native ${currentCountryObj?.currency ?? "GHS"} · Zero FX conversion fees on local cash & MoMo`
                              : `Settles locally in ${currentCountryObj?.currency ?? "GHS"} at mid-market benchmark`}
                          </span>
                        </div>

                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#f15a24] shrink-0 self-start sm:self-auto">
                          {fxSummary.isDomestic ? "Domestic tender" : "Mid-market benchmark"}
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                {/* STEP 3: Business details */}
                {step === 3 && (
                  <section className="flex flex-col gap-6">
                    <div>
                      <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
                        Business details
                      </h1>
                      <p className="text-sm sm:text-base text-[#6b7570] leading-normal">
                        Your business code, team size, primary contact, and first branch.
                      </p>
                    </div>

                    {/* Business code */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-[#10251b]" htmlFor="bc-input">
                        Business code
                      </label>
                      <input
                        id="bc-input"
                        autoCapitalize="characters"
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={20}
                        placeholder="MEDPLUS"
                        className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase font-bold text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
                        {...register("businessCode", {
                          setValueAs: (v: string) => v.toUpperCase().replace(/[^A-Z0-9-]/g, ""),
                        })}
                      />
                      <p className="text-[11px] sm:text-xs text-[#6b7570]">
                        Permanent code for receipts &amp; subdomain (e.g. {(businessCode || "medplus").toLowerCase()}.shikaly.com).
                      </p>
                      {errors.businessCode && (
                        <p className="text-xs font-semibold text-[#c0392b]">{errors.businessCode.message}</p>
                      )}
                    </div>

                    {/* Staff size selection cards in a compact 2-column grid */}
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-[#10251b]">
                        Staff size
                      </span>
                      <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Staff size">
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
                                "flex items-center gap-2.5 sm:gap-3 rounded-xl p-3 sm:p-3.5 text-left border-[1.5px] outline-none transition-all cursor-pointer",
                                active
                                  ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_#f15a24]"
                                  : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                              )}
                            >
                              <div
                                className={cn(
                                  "size-8 sm:size-9 shrink-0 rounded-xl flex items-center justify-center transition-colors",
                                  active ? "bg-[#f15a24] text-white" : "bg-[#f1eee8] text-[#10251b]"
                                )}
                              >
                                <Users className="size-4 stroke-[2]" aria-hidden="true" />
                              </div>
                              <div className="flex min-w-0 flex-1 flex-col">
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={cn(
                                      "text-xs sm:text-sm font-bold leading-tight",
                                      active ? "text-white" : "text-[#10251b]"
                                    )}
                                  >
                                    {option.label}
                                  </span>
                                  <span
                                    className={cn(
                                      "size-4 sm:size-4.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold transition-all",
                                      active
                                        ? "bg-[#f15a24] border-[#f15a24] text-white"
                                        : "border-[#d9d5ce] text-transparent"
                                    )}
                                  >
                                    <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                                  </span>
                                </div>
                                <p
                                  className={cn(
                                    "text-[11px] sm:text-xs leading-tight truncate mt-0.5",
                                    active ? "text-[#cfe0d6]" : "text-[#6b7570]"
                                  )}
                                >
                                  {option.hint}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Store contact: Phone & Email in side-by-side columns with unified Same as account toggle */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#10251b]">
                          Store contact
                        </span>
                        {(userEmail || userPhone) && (
                          <label className="flex items-center gap-1.5 cursor-pointer select-none text-[#6b7570] hover:text-[#10251b] transition-colors">
                            <input
                              type="checkbox"
                              checked={sameAsAccount}
                              onChange={(e) => handleToggleSameAsAccount(e.target.checked)}
                              className="size-3.5 rounded border-[#d9d5ce] accent-[#f15a24]"
                            />
                            <span className="text-xs font-medium">Same as account</span>
                          </label>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-[#10251b]" htmlFor="phone-input">
                            Shop phone
                          </label>
                          <div className="relative">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1.5 border-r border-[#d9d5ce] pr-2.5 pl-3 text-xs sm:text-sm font-semibold text-[#10251b]"
                            >
                              {currentCountryObj?.flag && <span className="text-sm leading-none">{currentCountryObj.flag}</span>}
                              <span>{currentCountryObj?.dial_code ?? "+233"}</span>
                            </span>
                            <input
                              id="phone-input"
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel-national"
                              placeholder={phoneRule?.example ?? "24 123 4567"}
                              className={cn(
                                "w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl py-2.5 pr-3 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]",
                                currentCountryObj?.flag ? "pl-[5.5rem] sm:pl-[5.75rem]" : "pl-16 sm:pl-[4.5rem]"
                              )}
                              {...register("phone")}
                              onChange={(e) => {
                                void register("phone").onChange(e);
                                const national = toNationalPhone(userPhone, currentCountryObj?.dial_code);
                                if (national && e.target.value !== national) {
                                  setSameAsAccount(false);
                                }
                              }}
                            />
                          </div>
                          {errors.phone && (
                            <p className="text-xs font-semibold text-[#c0392b]">{errors.phone.message}</p>
                          )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-[#10251b]" htmlFor="email-input">
                            Shop email
                          </label>
                          <input
                            id="email-input"
                            type="email"
                            autoComplete="email"
                            placeholder="shop@example.com"
                            className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
                            {...register("email")}
                            onChange={(e) => {
                              void register("email").onChange(e);
                              if (userEmail && e.target.value !== userEmail) {
                                setSameAsAccount(false);
                              }
                            }}
                          />
                          {errors.email && (
                            <p className="text-xs font-semibold text-[#c0392b]">{errors.email.message}</p>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#6b7570]">
                        Used for checkout receipts, order updates, and branch alerts.
                      </p>
                    </div>

                    {/* Main branch details with main toggle */}
                    <div className="flex flex-col gap-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-[#10251b]" htmlFor="main-branch-input">
                          Main branch name
                        </label>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isMain}
                          onClick={() => setIsMain(!isMain)}
                          className="flex items-center gap-2 group cursor-pointer"
                        >
                          <span className="text-xs font-medium text-[#6b7570] group-hover:text-[#10251b] transition-colors">
                            Set as main branch
                          </span>
                          <span
                            className={cn(
                              "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                              isMain ? "bg-[#10251b]" : "bg-[#d9d5ce]"
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "pointer-events-none inline-block size-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                                isMain ? "translate-x-4" : "translate-x-0"
                              )}
                            />
                          </span>
                        </button>
                      </div>
                      <input
                        id="main-branch-input"
                        className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
                        placeholder="e.g. Osu Main Branch"
                        {...register("mainBranchName")}
                      />
                      <p className="text-[11px] sm:text-xs text-[#6b7570]">
                        Your first branch is created as the designated Main Branch.
                      </p>
                    </div>
                  </section>
                )}

                {/* STEP 4: Tax & payments */}
                {step === 4 && (
                  <section>
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
                      Tax &amp; payments
                    </h1>
                    <p className="text-sm sm:text-base text-[#6b7570] mb-7 leading-normal">
                      Start selling with cash and MoMo now. Cards can come later.
                    </p>

                    <h3 className="font-bold text-base text-[#10251b] mb-3">How are your shelf prices set?</h3>
                    <div className="flex flex-col gap-3 mb-5" role="radiogroup" aria-label="Tax pricing mode">
                      {[
                        {
                          value: "inclusive",
                          title: "Tax inclusive",
                          desc: "Shelf price already includes taxes. Most shops.",
                        },
                        {
                          value: "exclusive",
                          title: "Tax exclusive",
                          desc: "Taxes are added at checkout.",
                        },
                      ].map((opt) => {
                        const isSelected = taxPricingMode === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setValue("taxPricingMode", opt.value as "inclusive" | "exclusive")}
                            className={cn(
                              "w-full text-left rounded-xl sm:rounded-2xl p-3.5 sm:p-4 cursor-pointer transition-all border-[1.5px] flex items-center justify-between gap-4",
                              isSelected
                                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_#f15a24]"
                                : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                            )}
                          >
                            <div>
                              <b className="block font-bold text-base leading-tight mb-0.5">{opt.title}</b>
                              <p className={cn("text-xs leading-normal", isSelected ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                                {opt.desc}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "size-5 sm:size-5.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                                isSelected
                                  ? "bg-[#f15a24] border-[#f15a24] text-white"
                                  : "border-[#d9d5ce] text-transparent"
                              )}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <label className="flex items-center gap-2.5 text-sm text-[#10251b] mb-8 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={vatRegistered}
                        onChange={(e) => setValue("vatRegistered", e.target.checked)}
                        className="size-4 rounded border-[#d9d5ce] accent-[#f15a24] cursor-pointer"
                      />
                      <span>We&apos;re VAT registered (enforces {currentStatutoryTax} on receipts)</span>
                    </label>

                    <h3 className="font-bold text-base text-[#10251b] mb-3">How will you collect payments?</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="radiogroup" aria-label="Payment collection mode">
                      {/* Manual Payment Option - styled like Pilot Pricing Card */}
                      {(() => {
                        const isManual = paymentCollectionMode === "manual";
                        const item = PAYMENT_MODE_DETAILS.manual;
                        return (
                          <button
                            type="button"
                            role="radio"
                            aria-checked={isManual}
                            onClick={() => setValue("paymentCollectionMode", "manual")}
                            className={cn(
                              "w-full text-left rounded-2xl p-5 cursor-pointer transition-all border-[1.5px] flex flex-col justify-between relative",
                              isManual
                                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_#f15a24]"
                                : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                            )}
                          >
                            <div>
                              {/* Header */}
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2">
                                  <span className={cn(
                                    "size-8 rounded-lg grid place-items-center shrink-0",
                                    isManual ? "bg-white/10 text-white" : "bg-[#f1eee8] text-[#10251b]"
                                  )}>
                                    <Banknote className="size-4.5 stroke-[2]" />
                                  </span>
                                  <b className="font-bold text-base leading-tight">{item.title}</b>
                                </div>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#d9f2e3] text-[#1d7a4c]">
                                  {item.badge}
                                </span>
                              </div>

                              {/* Price Callout */}
                              <div className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight mb-1">
                                {item.price}
                              </div>
                              <p className={cn("text-xs leading-normal mb-4", isManual ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                                {item.desc}
                              </p>

                              {/* Pros & Cons List */}
                              <ul className="space-y-2 text-xs mb-5">
                                {item.pros.map((p, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <Check className="size-3.5 text-[#27ae60] shrink-0 mt-0.5" />
                                    <span className={isManual ? "text-[#cfe0d6]" : "text-[#3f4a45]"}>{p}</span>
                                  </li>
                                ))}
                                {item.cons.map((c, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <X className="size-3.5 text-[#e74c3c] shrink-0 mt-0.5" />
                                    <span className={isManual ? "text-[#cfe0d6]/70" : "text-[#6b7570]"}>{c}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-3 border-t border-current/10">
                              <span className={cn("text-[11px] font-medium", isManual ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                                {item.footer}
                              </span>
                              <span
                                className={cn(
                                  "size-5 sm:size-5.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                                  isManual
                                    ? "bg-[#f15a24] border-[#f15a24] text-white"
                                    : "border-[#d9d5ce] text-transparent"
                                )}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </span>
                            </div>
                          </button>
                        );
                      })()}

                      {/* Integrated Payment Option - styled like Business Pricing Card */}
                      {(() => {
                        const isIntegrated = paymentCollectionMode === "integrated";
                        const item = PAYMENT_MODE_DETAILS.integrated;
                        return (
                          <button
                            type="button"
                            role="radio"
                            aria-checked={isIntegrated}
                            onClick={() => setValue("paymentCollectionMode", "integrated")}
                            className={cn(
                              "w-full text-left rounded-2xl p-5 cursor-pointer transition-all border-[1.5px] flex flex-col justify-between relative",
                              isIntegrated
                                ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_#f15a24]"
                                : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                            )}
                          >
                            <div>
                              {/* Header */}
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2">
                                  <span className={cn(
                                    "size-8 rounded-lg grid place-items-center shrink-0",
                                    isIntegrated ? "bg-[#f15a24] text-white" : "bg-[#f1eee8] text-[#10251b]"
                                  )}>
                                    <Zap className="size-4.5 stroke-[2]" />
                                  </span>
                                  <b className="font-bold text-base leading-tight">{item.title}</b>
                                </div>
                                <span className={cn(
                                  "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold",
                                  isIntegrated ? "bg-[#f15a24] text-white" : "bg-[#fbefd6] text-[#b7791f]"
                                )}>
                                  {item.badge}
                                </span>
                              </div>

                              {/* Price Callout */}
                              <div className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight mb-1">
                                {item.price}
                              </div>
                              <p className={cn("text-xs leading-normal mb-4", isIntegrated ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                                {item.desc}
                              </p>

                              {/* Pros & Cons List */}
                              <ul className="space-y-2 text-xs mb-5">
                                {item.pros.map((p, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <Check className={cn("size-3.5 shrink-0 mt-0.5", isIntegrated ? "text-[#f15a24]" : "text-[#27ae60]")} />
                                    <span className={isIntegrated ? "text-[#cfe0d6]" : "text-[#3f4a45]"}>{p}</span>
                                  </li>
                                ))}
                                {item.cons.map((c, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <X className="size-3.5 text-[#e74c3c] shrink-0 mt-0.5" />
                                    <span className={isIntegrated ? "text-[#cfe0d6]/70" : "text-[#6b7570]"}>{c}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-3 border-t border-current/10">
                              <span className={cn("text-[11px] font-medium", isIntegrated ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                                {item.footer}
                              </span>
                              <span
                                className={cn(
                                  "size-5 sm:size-5.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                                  isIntegrated
                                    ? "bg-[#f15a24] border-[#f15a24] text-white"
                                    : "border-[#d9d5ce] text-transparent"
                                )}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </span>
                            </div>
                          </button>
                        );
                      })()}
                    </div>

                    {/* Provider Cards when Integrated is active */}
                    {paymentCollectionMode === "integrated" && (
                      <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-[#f1eee8] border-[1.5px] border-[#d9d5ce] flex flex-col gap-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#10251b] uppercase tracking-wider">
                            Choose payment gateway:
                          </span>
                          <span className="text-[11px] text-[#6b7570] font-medium">
                            KYC documents requested after setup
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {DETAILED_PAYMENT_PROVIDERS.map((prov) => {
                            const isProvSelected = paymentProvider === prov.value;
                            return (
                              <button
                                key={prov.value}
                                type="button"
                                role="radio"
                                aria-checked={isProvSelected}
                                onClick={() => setValue("paymentProvider", prov.value)}
                                className={cn(
                                  "text-left rounded-xl sm:rounded-2xl p-3.5 sm:p-4 cursor-pointer transition-all border-[1.5px] flex flex-col justify-between gap-3",
                                  isProvSelected
                                    ? "bg-[#082a1a] text-white border-[#10251b] shadow-[3px_3px_0_#f15a24]"
                                    : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                                )}
                              >
                                <div>
                                  {/* Provider Header */}
                                  <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-base leading-tight">
                                        {prov.label}
                                      </span>
                                      {prov.value === "paystack" && (
                                        <span
                                          className={cn(
                                            "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider",
                                            isProvSelected
                                              ? "bg-[#f15a24] text-white"
                                              : "bg-[#e6e2db] text-[#10251b]"
                                          )}
                                        >
                                          Popular
                                        </span>
                                      )}
                                    </div>
                                    <span
                                      className={cn(
                                        "size-4.5 rounded-full border-[1.5px] grid place-items-center text-[10px] shrink-0 font-bold",
                                        isProvSelected
                                          ? "bg-[#f15a24] border-[#f15a24] text-white"
                                          : "border-[#d9d5ce] text-transparent"
                                      )}
                                    >
                                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                                    </span>
                                  </div>

                                  <div className="text-[11px] font-semibold text-[#f15a24] mb-2.5">
                                    {prov.fee}
                                  </div>

                                  {/* Pros & Cons */}
                                  <ul className="space-y-1.5 text-[11px] leading-snug">
                                    {prov.pros.map((p, i) => (
                                      <li key={i} className="flex items-start gap-1.5">
                                        <Check className="size-3 text-[#27ae60] shrink-0 mt-0.5" />
                                        <span className={isProvSelected ? "text-[#cfe0d6]" : "text-[#3f4a45]"}>{p}</span>
                                      </li>
                                    ))}
                                    {prov.cons.map((c, i) => (
                                      <li key={i} className="flex items-start gap-1.5">
                                        <X className="size-3 text-[#e74c3c] shrink-0 mt-0.5" />
                                        <span className={isProvSelected ? "text-[#cfe0d6]/70" : "text-[#6b7570]"}>{c}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className={cn(
                                  "text-[10px] font-medium pt-2 border-t border-current/10",
                                  isProvSelected ? "text-[#cfe0d6]" : "text-[#6b7570]"
                                )}>
                                  {prov.badge}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </section>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Actions Bar */}
          <div className="flex items-center justify-between mt-10 pt-4">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 1}
              className={cn(
                "inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-bold border-[1.5px] border-[#d9d5ce] bg-white text-[#10251b] transition-all hover:border-[#10251b] cursor-pointer",
                step === 1 ? "invisible pointer-events-none" : "visible"
              )}
            >
              Back
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center px-8 py-2.5 rounded-xl text-sm font-bold bg-[#f15a24] text-white border-[1.5px] border-[#10251b] shadow-[3px_3px_0_#10251b] hover:shadow-[4px_4px_0_#10251b] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_#10251b] transition-all cursor-pointer"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center justify-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold bg-[#f15a24] text-white border-[1.5px] border-[#10251b] shadow-[3px_3px_0_#10251b] hover:shadow-[4px_4px_0_#10251b] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_#10251b] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {pending && <Loader2 className="size-4 animate-spin" />}
                <span>Open my dashboard</span>
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
