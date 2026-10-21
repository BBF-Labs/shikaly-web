"use client";

import { MonitorSmartphone } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface DisplayPairFormProps {
  pairing: boolean;
  error: string | null;
  onPair: (code: string) => void;
}

export function DisplayPairForm({ pairing, error, onPair }: DisplayPairFormProps) {
  const codeId = useId();
  const [code, setCode] = useState("");

  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <form
        className="flex w-full max-w-md flex-col items-center gap-5 rounded-[1.5rem] border-[1.5px] border-border bg-white p-8 text-center shadow-[3px_3px_0_var(--ink)] dark:bg-card"
        onSubmit={(event) => {
          event.preventDefault();
          if (code.length === 6) onPair(code);
        }}
      >
        <span className="grid size-14 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
          <MonitorSmartphone className="size-7 text-ember" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold">Connect this screen</h1>
          <p className="text-sm text-stone">On the till, open Customer screen and type the 6-digit code it shows.</p>
        </div>
        <label htmlFor={codeId} className="sr-only">
          6-digit code
        </label>
        <Input
          id={codeId}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          className="h-16 rounded-[12px] text-center font-mono text-3xl tracking-[0.4em]"
        />
        {error && (
          <p role="alert" className="text-sm font-semibold text-alert-ink">
            {error}
          </p>
        )}
        <Button type="submit" variant="forest" pending={pairing} disabled={code.length !== 6} className="h-12 w-full rounded-[12px]">
          Connect
        </Button>
      </form>
    </div>
  );
}
