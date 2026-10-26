"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import {
  BUSINESS_CODE_REGEX,
  EASINGS,
  getExchangeRateSummary,
  summarizeTaxCodes,
  isNationalPhone,
  slugifyBusinessCode,
  storeSetupSchema,
  toNationalPhone,
  type StoreSetupValues,
} from "@/lib";
import { cn } from "@/lib/utils";

import { BrandLockup } from "@/components/layout";
import { RequestErrorBanner } from "./notice-banner";
import { PillButton } from "./pill-button";
import {
  StoreSetupCategoryStep,
  StoreSetupDetailsStep,
  StoreSetupLocationStep,
  StoreSetupPaymentStep,
  type StoreSetupFormProps,
} from "./store-setup";

export function StoreSetupForm({
  businessName = "",
  countries,
  currencies = [],
  regions,
  businessTypes = [],
  businessTypesLoading,
  taxCodes = [],
  paymentModes = [],
  paymentProviders = [],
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

  const availableCountries = countries;

  const initialCountryObj = availableCountries.find((item) => item.code === defaultValues.countryCode);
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
      category: defaultValues.category || "",
      countryCode: defaultValues.countryCode || "",
      region: defaultValues.region || "",
      currency: defaultValues.currency || initialCurrency?.code || "",
      businessName: defaultValues.businessName || businessName || "",
      businessCode: defaultValues.businessCode || (businessName ? slugifyBusinessCode(businessName) : ""),
      staffSize: defaultValues.staffSize || "1-5",
      digitalAddress: defaultValues.digitalAddress || "",
      mainBranchName: defaultValues.mainBranchName || (businessName ? `${businessName} Main Branch` : ""),
      taxPricingMode: defaultValues.taxPricingMode || "inclusive",
      paymentCollectionMode: defaultValues.paymentCollectionMode || "manual_only",
      paymentProvider: defaultValues.paymentProvider || "paystack",
      vatRegistered: false,
      email: initialEmail || "",
      phone: initialPhone || "",
      city: defaultValues.city || "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (defaultValues.businessName && defaultValues.businessName !== getValues("businessName")) {
      setValue("businessName", defaultValues.businessName);
    }
    if (defaultValues.businessCode && defaultValues.businessCode !== getValues("businessCode")) {
      setValue("businessCode", defaultValues.businessCode);
    }
    if (defaultValues.mainBranchName && !getValues("mainBranchName")) {
      setValue("mainBranchName", defaultValues.mainBranchName);
    }
    if (initialEmail && initialEmail !== getValues("email")) {
      setValue("email", initialEmail);
    }
    if (initialPhone && initialPhone !== getValues("phone")) {
      setValue("phone", initialPhone);
    }
  }, [
    defaultValues.businessName,
    defaultValues.businessCode,
    defaultValues.mainBranchName,
    initialEmail,
    initialPhone,
    setValue,
    getValues,
  ]);

  const category = useWatch({ control, name: "category" }) || "";
  const countryCode = useWatch({ control, name: "countryCode" }) || "";
  const currentRegion = useWatch({ control, name: "region" }) || "";
  const selectedCurrency = useWatch({ control, name: "currency" }) || initialCurrency?.code || "";
  const taxPricingMode = useWatch({ control, name: "taxPricingMode" }) || "inclusive";
  const paymentCollectionMode = useWatch({ control, name: "paymentCollectionMode" }) || "manual_only";
  const paymentProvider = useWatch({ control, name: "paymentProvider" }) || "paystack";
  const vatRegistered = useWatch({ control, name: "vatRegistered" }) || false;
  const currentBusinessName = useWatch({ control, name: "businessName" }) || businessName;
  const businessCode = useWatch({ control, name: "businessCode" });
  const staffSize = useWatch({ control, name: "staffSize" }) || "1-5";
  const currentCity = useWatch({ control, name: "city" });

  const currentCountryObj = availableCountries.find((item) => item.code === countryCode);
  const availableRegionList =
    regions.length > 0 ? regions : (currentCountryObj?.regions ?? []);

  const availableCurrencies = currencies;

  const currentStatutoryTax =
    selectedCurrency === currentCountryObj?.currency
      ? summarizeTaxCodes(taxCodes) || currentCountryObj?.tax_summary || ""
      : "";

  const fxSummary = getExchangeRateSummary(
    selectedCurrency,
    currentCountryObj?.currency ?? selectedCurrency,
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
    setValue("region", "");
    const targetCountry = availableCountries.find((item) => item.code === code);
    setValue("currency", targetCountry?.currency ?? "", { shouldValidate: true });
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
    enter: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
    center: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.25, ease: EASINGS.easeOut },
    },
    exit: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : -12,
      transition: { duration: 0.15, ease: EASINGS.easeOut },
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-(--lp-bg) text-(--lp-ink)">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 pt-5 sm:px-8 sm:pt-7">
        <BrandLockup size="md" />
        <span className="max-w-[55%] truncate rounded-full bg-(--lp-surface) px-4 py-2 text-[16px] font-medium text-(--lp-ink)">
          {currentBusinessName || businessName}
        </span>
      </header>

      <div
        className="mx-auto mt-6 flex w-full max-w-5xl gap-2 px-4 sm:mt-8 sm:px-8"
        role="progressbar"
        aria-label="Setup progress"
        aria-valuemin={1}
        aria-valuemax={4}
        aria-valuenow={step}
        aria-valuetext={`Step ${step} of 4`}
      >
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--lp-raise)">
            <div
              className="h-full rounded-full bg-(--lp-ember) transition-[width] duration-250 ease-out motion-reduce:transition-none"
              style={{ width: s <= step ? "100%" : "0%" }}
            />
          </div>
        ))}
      </div>

      <form
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col"
          noValidate
          onSubmit={(e) => {
            if (step < 4) {
              e.preventDefault();
              return;
            }
            void handleSubmit(onSubmit)(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && step < 4) {
              e.preventDefault();
              handleNext();
            }
          }}
        >
          <div className="flex-1 px-4 pt-10 pb-10 sm:px-8 sm:pt-14">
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
                    businessTypes={businessTypes}
                    loading={businessTypesLoading}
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
                    selectedRegion={currentRegion}
                    selectedCurrency={selectedCurrency}
                    currentStatutoryTax={currentStatutoryTax}
                    fxSummary={fxSummary}
                    errors={errors}
                    onCountrySelect={handleCountrySelect}
                    onRegionSelect={(val) =>
                      setValue("region", val, { shouldValidate: true, shouldDirty: true })
                    }
                    onCurrencySelect={(val) =>
                      setValue("currency", val, { shouldValidate: true, shouldDirty: true })
                    }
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
                    paymentModes={paymentModes}
                    paymentProviders={paymentProviders}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          </div>

          <div className="sticky bottom-0 z-10 bg-(--lp-bg)/90 backdrop-blur">
            <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-4 sm:justify-between sm:px-8">
              <PillButton
                type="button"
                variant="outline"
                size="md"
                onClick={handleBack}
                className={cn("flex-1 sm:w-auto sm:flex-none", step === 1 && "invisible pointer-events-none")}
                disabled={step === 1}
              >
                Back
              </PillButton>
              {step < 4 ? (
                <PillButton
                  key="continue"
                  type="button"
                  size="md"
                  arrow
                  onClick={handleNext}
                  className="flex-1 sm:w-auto sm:flex-none sm:min-w-44"
                >
                  Continue
                </PillButton>
              ) : (
                <PillButton
                  key="submit"
                  type="submit"
                  size="md"
                  pending={pending}
                  className="flex-1 sm:w-auto sm:flex-none sm:min-w-44"
                >
                  Open my dashboard
                </PillButton>
              )}
            </div>
          </div>
        </form>
    </div>
  );
}
