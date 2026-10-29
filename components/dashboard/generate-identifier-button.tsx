"use client";

import { Hash, LoaderCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface GenerateIdentifierButtonProps {
  /** What the button fills, read out as "Generate <label>". */
  label: string;
  onGenerate: () => Promise<string | null>;
  onGenerated: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/** A small square button beside a code field that fills it from the business's numbering template. */
export function GenerateIdentifierButton({ label, onGenerate, onGenerated, disabled, className }: GenerateIdentifierButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleClick = async () => {
    setIsGenerating(true);
    try {
      const value = await onGenerate();
      if (value) onGenerated(value);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      title={`Generate ${label}`}
      aria-label={`Generate ${label}`}
      disabled={disabled || isGenerating}
      onClick={() => void handleClick()}
      className={cn(
        "shrink-0 rounded-lg border-[1.5px] border-border shadow-[2px_2px_0_var(--ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none",
        className,
      )}
    >
      {isGenerating ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Hash className="size-4" aria-hidden="true" />}
    </Button>
  );
}
