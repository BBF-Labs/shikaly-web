"use client";

import { FileCheck2, LoaderCircle, Upload } from "lucide-react";
import { useState } from "react";

import type { IComplianceDocument } from "@/interface";
import { describeRequestError, PAYOUTS, validateUploadFile } from "@/lib";
import { cn } from "@/lib/utils";

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;

function formatFileSize(bytes: number): string {
  if (bytes >= BYTES_PER_MB) return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / BYTES_PER_KB))} KB`;
}

export interface DocumentUploadProps {
  id: string;
  label: string;
  hint?: string;
  /** The document already on file for this slot. */
  document?: IComplianceDocument | null;
  /** Uploads the chosen file; resolves with the stored document. */
  onUpload: (file: File) => Promise<IComplianceDocument>;
  /** The form's error for this slot (e.g. nothing uploaded yet). */
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * One document slot: tap (or drop a file) to upload, then the stored file with a "Replace" option.
 * Checks the type and size before sending, so a too-big photo fails instantly.
 */
export function DocumentUpload({ id, label, hint, document, onUpload, error, disabled, className }: DocumentUploadProps) {
  const [pending, setPending] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<IComplianceDocument | null>(null);
  const [dragging, setDragging] = useState(false);

  const current = uploaded ?? document ?? null;
  const shownError = uploadError ?? error;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const maxMb = Math.round(PAYOUTS.MAX_UPLOAD_BYTES / BYTES_PER_MB);

  const handleFile = async (file: File | undefined) => {
    if (!file || pending) return;
    const invalid = validateUploadFile(file);
    if (invalid) {
      setUploadError(invalid);
      return;
    }
    setUploadError(null);
    setPending(true);
    try {
      setUploaded(await onUpload(file));
    } catch (failure) {
      setUploadError(describeRequestError(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span id={`${id}-label`} className="text-xs font-semibold text-(--lp-ink) sm:text-sm">
        {label}
      </span>
      <input
        id={id}
        type="file"
        accept={PAYOUTS.UPLOAD_MIME_TYPES.join(",")}
        className="peer sr-only"
        disabled={disabled || pending}
        aria-labelledby={`${id}-label`}
        aria-describedby={cn(hintId, shownError && errorId)}
        aria-invalid={!!shownError || undefined}
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFile(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "pressable flex min-h-[4.5rem] cursor-pointer items-center gap-3 rounded-[1rem] px-3.5 py-3 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ember peer-disabled:cursor-not-allowed",
          current
            ? "bg-mint/45 ring-1 ring-mint-ink/15"
            : "border-2 border-dashed bg-white/70 hover:bg-card",
          !current && (shownError ? "border-alert-ink/50" : "border-charcoal/15"),
          dragging && "border-ember bg-(--lp-surface)",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-[1rem]",
            current ? "bg-card text-mint-ink" : "bg-(--lp-surface) text-(--lp-ink)",
          )}
        >
          {pending ? (
            <LoaderCircle className="size-4.5 animate-spin" />
          ) : current ? (
            <FileCheck2 className="size-4.5" />
          ) : (
            <Upload className="size-4.5" />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          {pending ? (
            <span className="text-sm font-semibold text-(--lp-ink)">Uploading…</span>
          ) : current ? (
            <>
              <span className="truncate text-sm font-semibold text-(--lp-ink)">{current.file_name}</span>
              <span className="text-xs text-(--lp-muted)">{formatFileSize(current.size_bytes)} · Uploaded</span>
            </>
          ) : (
            <>
              <span className="text-sm font-semibold text-(--lp-ink)">Choose a file or take a photo</span>
              <span id={hintId} className="text-xs text-(--lp-muted)">
                {hint ?? `JPG, PNG or PDF, up to ${maxMb} MB`}
              </span>
            </>
          )}
        </span>
        {current && !pending && (
          <span className="shrink-0 rounded-full bg-card px-3 py-1 text-xs font-semibold text-ember">Replace</span>
        )}
      </label>
      {current && (
        <span id={hintId} className="sr-only">
          {current.file_name} is uploaded. Choose another file to replace it.
        </span>
      )}
      <span aria-live="polite" className="contents">
        {shownError && (
          <span id={errorId} className="text-xs text-alert-ink sm:text-sm">
            {shownError}
          </span>
        )}
      </span>
    </div>
  );
}
