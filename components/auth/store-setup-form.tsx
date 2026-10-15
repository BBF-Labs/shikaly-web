"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Loader2 } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import {
  BUSINESS_CODE_REGEX,
  EASINGS,
  getExchangeRateSummary,
  getStatutoryTax,
  isNationalPhone,
  slugifyBusinessCode,
  storeSetupSchema,
  toNationalPhone,
  type StoreSetupValues,
} from "@/lib";
import { cn } from "@/lib/utils";

import { RequestErrorBanner } from "./notice-banner";
import {
  COUNTRY_META,
  DEFAULT_CURRENCIES,
  StoreSetupCategoryStep,
  StoreSetupDetailsStep,
  StoreSetupHeader,
  StoreSetupLocationStep,
  StoreSetupPaymentStep,
  StoreSetupProgress,
  type StoreSetupFormProps,
} from "./store-setup";

// Re-export all subcomponents and constants for backwards compatibility
export * from "./store-setup";

export function StoreSetupForm({
  businessName = "MedPlus Pharmacy",
  countries,
  currencies = [],
  regions,
  currency: initialCurrency,
  userEmail,
  userPhone,
  defaultValues,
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

  // Scroll to top on every step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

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

  const handleCountrySelect = (code: string) => {
    setValue("countryCode", code, { shouldValidate: true });
    const meta = COUNTRY_META[code] ?? COUNTRY_META.GH;
    setValue("region", meta.r[0] || "");
    const targetCountry = availableCountries.find((item) => item.code === code);
    const targetCurrency = targetCountry?.currency || meta.sym;
    setValue("currency", targetCurrency, { shouldValidate: true });
    onCountryChange(code);
  };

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
      const bc = getValues("businessCode")?.trim().toUpperCase().replace(/^SHKLY-?/i, "");
      if (!bc || !/^[A-Z0-9](?:[A-Z0-9-]{0,18})[A-Z0-9]?$/.test(bc)) {
        setError("businessCode", {
          type: "manual",
          message: "Use 2-20 capital letters, numbers, or dashes",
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
      <StoreSetupHeader businessName={currentBusinessName || businessName} />

      {/* Progress & Step Indicator */}
      <StoreSetupProgress step={step} totalSteps={4} onBack={handleBack} />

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
                {step === 1 && (
                  <StoreSetupCategoryStep
                    category={category}
                    onSelectCategory={(val) => {
                      setValue("category", val, { shouldValidate: true, shouldDirty: true });
                      clearErrors("category");
                    }}
                    error={errors.category?.message}
                  />
                )}

                {step === 2 && (
                  <StoreSetupLocationStep
                    register={register}
                    availableCountries={availableCountries}
                    availableRegionList={availableRegionList}
                    availableCurrencies={availableCurrencies}
                    currentCountryObj={currentCountryObj}
                    countryCode={countryCode}
                    selectedCurrency={selectedCurrency}
                    currentStatutoryTax={currentStatutoryTax}
                    fxSummary={fxSummary}
                    errors={errors}
                    onCountrySelect={handleCountrySelect}
                  />
                )}

                {step === 3 && (
                  <StoreSetupDetailsStep
                    register={register}
                    businessCode={businessCode}
                    staffSize={staffSize}
                    onStaffSizeChange={(size) => setValue("staffSize", size, { shouldDirty: true })}
                    currentCountryObj={currentCountryObj}
                    countryCode={countryCode}
                    userEmail={userEmail}
                    userPhone={userPhone}
                    sameAsAccount={sameAsAccount}
                    onToggleSameAsAccount={handleToggleSameAsAccount}
                    onContactInputChange={() => setSameAsAccount(false)}
                    isMain={isMain}
                    onToggleIsMain={setIsMain}
                    errors={errors}
                  />
                )}

                {step === 4 && (
                  <StoreSetupPaymentStep
                    taxPricingMode={taxPricingMode}
                    onTaxPricingModeChange={(mode) => setValue("taxPricingMode", mode)}
                    vatRegistered={vatRegistered}
                    onVatRegisteredChange={(checked) => setValue("vatRegistered", checked)}
                    currentStatutoryTax={currentStatutoryTax}
                    paymentCollectionMode={paymentCollectionMode}
                    onPaymentCollectionModeChange={(mode) => setValue("paymentCollectionMode", mode)}
                    paymentProvider={paymentProvider}
                    onPaymentProviderChange={(provider) => setValue("paymentProvider", provider)}
                  />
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
