"use client";

import { Download, LoaderCircle, Upload } from "lucide-react";
import { useId } from "react";

import { Button } from "@/components/ui/button";

export interface ProductCsvActionsProps {
  onImport: (file: File) => void;
  onExport: () => void;
  isImporting: boolean;
  isExporting: boolean;
}

export function ProductCsvActions({ onImport, onExport, isImporting, isExporting }: ProductCsvActionsProps) {
  const inputId = useId();

  return (
    <>
      <input
        id={inputId}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onImport(file);
        }}
      />
      <Button
        type="button"
        variant="outline"
        className="h-10 px-4 text-sm"
        disabled={isImporting}
        onClick={() => document.getElementById(inputId)?.click()}
      >
        {isImporting ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="size-4" aria-hidden="true" />
        )}
        <span>Import CSV</span>
      </Button>
      <Button type="button" variant="outline" className="h-10 px-4 text-sm" disabled={isExporting} onClick={onExport}>
        {isExporting ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-4" aria-hidden="true" />
        )}
        <span>Export</span>
      </Button>
    </>
  );
}
