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
        className="flex w-full max-w-md flex-col items-center gap-5 rounded-[1.25rem] bg-(--lp-surface) p-8 text-center"
        onSubmit={(event) => {
          event.preventDefault();
          if (code.length === 6) onPair(code);
        }}
      >
        <span className="grid size-16 place-items-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
          <MonitorSmartphone className="size-8" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-4xl font-semibold tracking-tight">Connect this screen</h1>
          <p className="text-base text-(--lp-muted)">On the till, open Customer screen and type the 6-digit code it shows.</p>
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
          className="h-20 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) text-center text-4xl tracking-[0.4em] tabular-nums"
        />
        {error && (
          <p role="alert" className="text-base font-semibold text-(--lp-ink)">
            {error}
          </p>
        )}
        <Button type="submit" variant="dark" pending={pairing} disabled={code.length !== 6} className="h-14 w-full text-base">
          Connect
        </Button>
      </form>
    </div>
  );
}
