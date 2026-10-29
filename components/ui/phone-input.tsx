"use client";

import { useState } from "react";

import { Input, type InputProps } from "@/components/ui/input";
import { DEFAULT_PHONE_REGION, formatAsYouType, formatNational, phoneValueFromInput } from "@/lib/phone";

export type PhoneInputProps = Omit<InputProps, "value" | "defaultValue" | "onChange" | "type"> & {
  value: string | null | undefined;
  onChange: (value: string) => void;
  region?: string;
  invalid?: boolean;
};

export function PhoneInput({ value, onChange, region = DEFAULT_PHONE_REGION, invalid, ...props }: PhoneInputProps) {
  const [text, setText] = useState(() => formatNational(value, region));
  const [emitted, setEmitted] = useState(value ?? "");

  if ((value ?? "") !== emitted) {
    setEmitted(value ?? "");
    setText(formatNational(value, region));
  }

  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      {...props}
      value={text}
      onChange={(event) => {
        const typed = event.target.value;
        const deleting = typed.length < text.length;
        const next = deleting ? typed : formatAsYouType(typed, region);
        const emittedValue = phoneValueFromInput(typed, region);
        setText(next);
        setEmitted(emittedValue);
        onChange(emittedValue);
      }}
    />
  );
}
