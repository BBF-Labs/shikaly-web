"use client";

import {
  CameraOff,
  Flashlight,
  FlashlightOff,
  LoaderCircle,
  Search,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCameraBarcode,
  type TCameraScanStatus,
} from "@/hooks/use-camera-barcode";
import { isPlausibleBarcode, type TBarcodeFormat } from "@/lib";
import { cn } from "@/lib/utils";

import { LabelDialog } from "./label-dialog";

const MANUAL_INPUT_ID = "scan-manual-code";

/** Why the camera isn't scanning, in the shop owner's words. */
const FALLBACK_COPY: Partial<
  Record<TCameraScanStatus, { title: string; body: string }>
> = {
  unsupported: {
    title: "This browser can't scan with the camera",
    body: "Chrome on Android can. On this device, type the code below or use a USB or Bluetooth scanner.",
  },
  denied: {
    title: "Camera access is blocked",
    body: "Allow the camera for this site in your browser settings, or type the code below.",
  },
  "no-camera": {
    title: "No camera found",
    body: "Type the code below, or plug in a USB or Bluetooth scanner.",
  },
  error: {
    title: "The camera didn't start",
    body: "Close other apps using the camera and try again, or type the code below.",
  },
};

export interface CameraScannerProps {
  /** A check-digit-valid code from the camera, or a code typed in (`format` "manual"). */
  onDetected: (code: string, format: TBarcodeFormat) => void;
  onClose: () => void;
}

/**
 * PWA camera scanning for phones without a hardware scanner: the rear camera under a scan frame,
 * torch where available, beep and buzz on a read. Falls back to typing the code whenever the
 * browser can't scan or the camera is refused. Mount it to open it; unmounting releases the camera.
 */
export function CameraScanner({ onDetected, onClose }: CameraScannerProps) {
  const { videoRef, status, torchAvailable, torchOn, toggleTorch } =
    useCameraBarcode({ onDetected });
  const [manualCode, setManualCode] = useState("");
  const [manualError, setManualError] = useState<string>();
  const fallback = FALLBACK_COPY[status];

  const submitManual = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = manualCode.trim();
    if (!code) return setManualError("Type the numbers under the barcode.");
    if (!isPlausibleBarcode(code, "manual")) {
      return setManualError(
        "Those digits don't add up. Check them against the label and try again.",
      );
    }
    setManualError(undefined);
    onDetected(code, "manual");
  };

  return (
    <LabelDialog
      open
      onClose={onClose}
      title="Scan a barcode"
      description="Hold the barcode inside the frame. It reads on its own."
    >
      {fallback ? (
        <div
          role="status"
          className="flex flex-col items-center gap-3 rounded-[1.25rem] bg-sand px-5 py-7 text-center"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-white text-ember shadow-[0_1px_2px_rgb(29_30_27/0.06)]">
            <CameraOff className="size-5" aria-hidden="true" />
          </span>
          <p className="font-display text-base font-extrabold tracking-tight">
            {fallback.title}
          </p>
          <p className="max-w-xs text-sm leading-relaxed text-stone">
            {fallback.body}
          </p>
        </div>
      ) : (
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-charcoal">
          <video
            ref={videoRef}
            muted
            playsInline
            autoPlay
            className="absolute inset-0 size-full object-cover"
          />
          <ScanFrame scanning={status === "scanning"} />
          {status === "starting" && (
            <p
              role="status"
              className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 text-sm font-medium text-white"
            >
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              Starting the camera…
            </p>
          )}
          {torchAvailable && (
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={() => void toggleTorch()}
              aria-pressed={torchOn}
              aria-label={torchOn ? "Turn torch off" : "Turn torch on"}
              className="absolute top-3 right-3 size-10 rounded-[10px] bg-black/50 text-white hover:bg-black/70"
            >
              {torchOn ? (
                <FlashlightOff className="size-5" aria-hidden="true" />
              ) : (
                <Flashlight className="size-5" aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      )}

      <form
        onSubmit={submitManual}
        noValidate
        className="mt-5 flex flex-col gap-3"
      >
        <div>
          <label
            htmlFor={MANUAL_INPUT_ID}
            className="mb-1 block text-sm font-semibold text-charcoal"
          >
            Or type the code
          </label>
          <Input
            id={MANUAL_INPUT_ID}
            value={manualCode}
            onChange={(event) => {
              setManualCode(event.target.value);
              setManualError(undefined);
            }}
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="e.g. 4006381333931"
            className="font-mono tracking-wide"
          />
          {manualError && (
            <p className="mt-1 text-xs text-destructive">{manualError}</p>
          )}
        </div>
        <Button type="submit" variant="forest" size="default">
          <Search className="size-4" aria-hidden="true" />
          <span>Look up</span>
        </Button>
      </form>
    </LabelDialog>
  );
}

/** Corner brackets around the read area, and a sweeping line while scanning. */
function ScanFrame({ scanning }: { scanning: boolean }) {
  const corner = "absolute size-7 border-ember";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div className="relative h-[42%] w-[78%] rounded-xl shadow-[0_0_0_100vmax_rgb(0_0_0/0.35)]">
        <span
          className={cn(
            corner,
            "top-0 left-0 rounded-tl-xl border-t-4 border-l-4",
          )}
        />
        <span
          className={cn(
            corner,
            "top-0 right-0 rounded-tr-xl border-t-4 border-r-4",
          )}
        />
        <span
          className={cn(
            corner,
            "bottom-0 left-0 rounded-bl-xl border-b-4 border-l-4",
          )}
        />
        <span
          className={cn(
            corner,
            "right-0 bottom-0 rounded-br-xl border-r-4 border-b-4",
          )}
        />
        {scanning && (
          <span className="absolute inset-x-3 top-1/2 h-0.5 rounded-full bg-ember/90 shadow-[0_0_12px_rgb(238_106_0/0.9)] motion-safe:animate-pulse" />
        )}
      </div>
    </div>
  );
}
