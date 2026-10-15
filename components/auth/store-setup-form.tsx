"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Coins,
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

export interface StoreSetupFormProps {
  countries: ICountry[];
  countriesLoading?: boolean;
  /** Regions of the chosen country. */
  regions: string[];
  regionsLoading?: boolean;
  /** The country's currency, for the "what this sets" summary. */
  currency?: ICurrency | null;
  defaultValues: Pick<StoreSetupValues, "countryCode" | "businessCode">;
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
    <fieldset className="flex flex-col gap-3.5">
      <legend className="mb-3.5 flex items-start gap-3">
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
    defaultValues: { category: "", region: "", digitalAddress: "", phone: "", ...defaultValues },
  });

  const countryCode = useWatch({ control, name: "countryCode" }) || defaultValues.countryCode;
  const category = useWatch({ control, name: "category" });
  const country =
    availableCountries.find((item) => item.code === countryCode) ??
    availableCountries[0];
  const phoneRule = PHONE_RULES[countryCode];
  const currentRegions = regions.length > 0 ? regions : (DEFAULT_REGIONS[countryCode] ?? []);

  // Later defaults (the detected country, the suggested code) fill fields the person hasn't touched.
  useEffect(() => {
    if (!getFieldState("countryCode").isDirty) setValue("countryCode", defaultValues.countryCode);
    if (!getFieldState("businessCode").isDirty) setValue("businessCode", defaultValues.businessCode);
  }, [defaultValues.countryCode, defaultValues.businessCode, getFieldState, setValue]);

  useEffect(() => {
    if (!fieldErrors) return;
    for (const [field, message] of Object.entries(fieldErrors)) {
      if (message) setError(field as keyof StoreSetupValues, { type: "server", message });
    }
  }, [fieldErrors, setError]);

  const countryField = register("countryCode");

  const handleNext = () => {
    if (step === 1) {
      const code = getValues("businessCode");
      if (!code || !BUSINESS_CODE_REGEX.test(code)) {
        setError("businessCode", {
          type: "manual",
          message: "Use 3-20 letters, numbers or dashes",
        });
        return;
      }
      clearErrors("businessCode");
      setStep(2);
    } else if (step === 2) {
      const cat = getValues("category");
      if (!cat) {
        setError("category", {
          type: "manual",
          message: "Choose what you sell",
        });
        return;
      }
      clearErrors("category");
      setStep(3);
    } else if (step === 3) {
      const c = getValues("countryCode");
      if (!c || c.length !== 2) {
        setError("countryCode", {
          type: "manual",
          message: "Choose a country",
        });
        return;
      }
      clearErrors("countryCode");
      setStep(4);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const SETUP_STEPS = [
    { step: 1, title: "Code", full: "Business code" },
    { step: 2, title: "Category", full: "What you sell" },
    { step: 3, title: "Country", full: "Where you trade" },
    { step: 4, title: "Branch", full: "Main branch" },
  ] as const;

  return (
    <div className="flex flex-col">
      <AuthHeading
        title="Set up your store"
        description="Four quick choices. You can change any of them later in Settings."
      />

      <div className="mt-4 mb-5 sm:mt-5 sm:mb-6 flex flex-col gap-2">
        <div className="grid grid-cols-4 gap-2">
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
          Step {step} of 4: <span className="font-semibold text-charcoal">{SETUP_STEPS[step - 1].full}</span>
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && step < 4) {
            e.preventDefault();
            handleNext();
          }
        }}
        className="flex flex-col gap-6"
      >
        {step === 1 && (
          <>
            <Section
              step={1}
              title="Your business code"
              description="Staff type this with their PIN to sign in on a new shop device."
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
                  className="font-display text-lg font-bold tracking-[0.12em] uppercase"
                  {...register("businessCode", {
                    setValueAs: (value: string) => value.toUpperCase().replace(/\s+/g, ""),
                  })}
                />
              </FormField>
            </Section>

            <PillButton type="button" arrow onClick={handleNext} className="mt-2">
              Continue
            </PillButton>
          </>
        )}

        {step === 2 && (
          <>
            <Section step={2} title="What you sell" description="We'll switch on the right tools for it.">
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
                        active ? "ring-2 ring-ember" : "ring-charcoal/5 hover:ring-charcoal/15",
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

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleBack}
                className="font-body text-sm font-semibold text-stone hover:text-charcoal transition-colors px-3 py-2 -ml-3"
              >
                ← Back
              </button>
              <PillButton type="button" arrow onClick={handleNext}>
                Continue
              </PillButton>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <Section step={3} title="Where you trade" description="Sets your country, currency, tax preset and phone format.">
              <FormField label="Country" htmlFor="countryCode" error={errors.countryCode?.message}>
                <SelectInput
                  id="countryCode"
                  disabled={countriesLoading && availableCountries.length === 0}
                  invalid={!!errors.countryCode}
                  {...countryField}
                  onChange={(event) => {
                    void countryField.onChange(event);
                    setValue("region", "");
                    onCountryChange(event.target.value);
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

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  {
                    icon: Coins,
                    term: "Currency",
                    detail: currency ? `${currency.symbol} · ${currency.name}` : (country?.currency ?? "—"),
                  },
                  {
                    icon: Receipt,
                    term: "Tax preset",
                    detail: TAX_PRESETS[countryCode] ?? "Add rates in Settings",
                  },
                  {
                    icon: Phone,
                    term: "Phone format",
                    detail: country?.dial_code
                      ? `${country.dial_code} ${phoneRule?.example ?? ""}`.trim()
                      : "—",
                  },
                ].map((item) => (
                  <div
                    key={item.term}
                    className="flex items-center gap-3 rounded-xl sm:rounded-2xl bg-white p-3 sm:p-3.5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] ring-1 ring-charcoal/5"
                  >
                    <div className="flex size-9 sm:size-10 shrink-0 items-center justify-center rounded-xl bg-sand/80 text-charcoal">
                      <item.icon className="size-4 sm:size-4.5 text-stone" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-body text-[0.6875rem] font-semibold tracking-wider text-stone uppercase">
                        {item.term}
                      </span>
                      <span
                        className="truncate font-body text-xs sm:text-sm font-semibold text-charcoal"
                        title={item.detail}
                      >
                        {item.detail}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {countryDetected && (
                <p className="-mt-1 font-body text-xs text-stone">
                  We picked {country?.name ?? "your country"} from your location.
                </p>
              )}
            </Section>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleBack}
                className="font-body text-sm font-semibold text-stone hover:text-charcoal transition-colors px-3 py-2 -ml-3"
              >
                ← Back
              </button>
              <PillButton type="button" arrow onClick={handleNext}>
                Continue
              </PillButton>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <Section
              step={4}
              title="Your main branch"
              description="We've created it for you. Add more branches any time."
            >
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

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {country?.digital_address_pattern && (
                  <FormField
                    label="Digital address (optional)"
                    htmlFor="digitalAddress"
                    error={errors.digitalAddress?.message}
                  >
                    <TextInput
                      id="digitalAddress"
                      autoCapitalize="characters"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="GA-183-9021"
                      invalid={!!errors.digitalAddress}
                      className="uppercase"
                      {...register("digitalAddress")}
                    />
                  </FormField>
                )}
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
              </div>
            </Section>

            <RequestErrorBanner error={error} />

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleBack}
                className="font-body text-sm font-semibold text-stone hover:text-charcoal transition-colors px-3 py-2 -ml-3"
              >
                ← Back
              </button>
              <PillButton type="submit" arrow pending={pending}>
                Open my dashboard
              </PillButton>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
