"use client";

import {
  Bluetooth,
  CheckCircle2,
  FileText,
  Laptop,
  LockKeyhole,
  MonitorSmartphone,
  Plus,
  Printer,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Trash2,
  Unlink,
  Usb,
  Wifi,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import { useIsHydrated } from "@/hooks/use-is-hydrated";

import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IBranch, IPairedDevice, ISyncStatus } from "@/interface";
import {
  BROWSER_PRINTER_ID,
  COUNTER_PRINTER_ID,
  getItem,
  printReceipt,
  ROUTES,
  setItem,
  type IPlanLimitGuard,
  type IReceiptPrinter,
} from "@/lib";
import { cn, formatDateTime } from "@/lib/utils";

import { PlanLimitNote } from "./plan-limit-note";

export interface DevicesViewProps {
  businessName: string;
  branches: IBranch[];
  pairedDevice: IPairedDevice | null;
  devices: ISyncStatus[];
  isLoading?: boolean;
  onRevokeDevice: (deviceId: string) => Promise<void> | void;
  isRevokingDevice?: boolean;
  onUnpairThisBrowser: () => void;
  onOpenTill: () => void;
  planLimit?: IPlanLimitGuard | null;
  onPlanLimitReached?: () => void;
}

export type TPaperWidth = "80mm" | "58mm";
export type TPrinterConnectionMethod = "usb" | "bluetooth" | "network" | "browser";

interface IConfiguredPrinter extends IReceiptPrinter {
  isDefault?: boolean;
  paperWidth: TPaperWidth;
  connectionType: TPrinterConnectionMethod;
  ipAddress?: string;
  autoCut: boolean;
  drawerKick: boolean;
}

const DEFAULT_PRINTERS: IConfiguredPrinter[] = [
  {
    id: BROWSER_PRINTER_ID,
    name: "System Print Dialog",
    detail: "Browser print dialog (AirPrint / USB driver / PDF)",
    status: "ready",
    isDefault: true,
    paperWidth: "80mm",
    connectionType: "browser",
    autoCut: false,
    drawerKick: false,
  },
];

export function DevicesView({
  businessName,
  branches,
  pairedDevice,
  devices,
  isLoading = false,
  onRevokeDevice,
  isRevokingDevice = false,
  onUnpairThisBrowser,
  onOpenTill,
  planLimit,
  onPlanLimitReached,
}: DevicesViewProps) {
  const [printers, setPrinters] = useState<IConfiguredPrinter[]>(() => {
    const saved = getItem<IConfiguredPrinter[]>("shikaly_printers");
    if (saved && Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    return DEFAULT_PRINTERS;
  });

  useEffect(() => {
    setItem("shikaly_printers", printers);
  }, [printers]);

  const [defaultPaperWidth, setDefaultPaperWidth] = useState<TPaperWidth>("80mm");
  const [autoCutGlobal, setAutoCutGlobal] = useState(true);
  const [drawerKickGlobal, setDrawerKickGlobal] = useState(true);

  // Connect printer modal state
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const [newPrinterMethod, setNewPrinterMethod] = useState<TPrinterConnectionMethod>("usb");
  const [newPrinterName, setNewPrinterName] = useState("");
  const [newPrinterIp, setNewPrinterIp] = useState("192.168.1.100");
  const [newPrinterPort, setNewPrinterPort] = useState("9100");
  const [newPrinterPaper, setNewPrinterPaper] = useState<TPaperWidth>("80mm");

  // Unpair device confirm dialog state
  const [targetUnpairDevice, setTargetUnpairDevice] = useState<{
    id: string;
    name: string;
    isCurrentBrowser?: boolean;
  } | null>(null);

  // Active printer testing state
  const [isTestPrinting, setIsTestPrinting] = useState<string | null>(null);

  const headingId = useId();
  const hydrated = useIsHydrated();

  const handleExecuteTestPrint = (printer: IConfiguredPrinter) => {
    setIsTestPrinting(printer.id);
    const result = printReceipt(printer, () => {
      if (typeof window !== "undefined") {
        window.print();
      }
    });

    setTimeout(() => {
      setIsTestPrinting(null);
      if (result.ok) {
        toast.success(`Test receipt sent to ${printer.name} (${printer.paperWidth}).`);
      } else {
        toast.error(
          result.status === "offline"
            ? `${printer.name} is offline. Check connection cable or Bluetooth pairing.`
            : `${printer.name} is out of paper. Load a new thermal roll.`,
        );
      }
    }, 400);
  };

  const handleRequestPrinterAccess = async () => {
    if (newPrinterMethod === "usb") {
      if (typeof navigator !== "undefined" && "usb" in navigator) {
        try {
          const usb = (navigator as unknown as { usb: { requestDevice: (o: unknown) => Promise<{ productName?: string; manufacturerName?: string }> } }).usb;
          const device = await usb.requestDevice({ filters: [] });
          const label = device.productName || device.manufacturerName || "USB Thermal Printer";
          setNewPrinterName(label);
          toast.success(`Access granted for: ${label}`);
          return label;
        } catch (err: unknown) {
          const e = err as { name?: string };
          if (e?.name !== "NotFoundError") {
            toast.error("WebUSB permission was denied or cancelled.");
          }
          return null;
        }
      } else {
        toast.info("WebUSB is not supported in this browser. Use Chrome/Edge or System Print.");
        return null;
      }
    } else if (newPrinterMethod === "bluetooth") {
      if (typeof navigator !== "undefined" && "bluetooth" in navigator) {
        try {
          const bt = (navigator as unknown as { bluetooth: { requestDevice: (o: unknown) => Promise<{ name?: string }> } }).bluetooth;
          const device = await bt.requestDevice({ acceptAllDevices: true });
          const label = device.name || "Bluetooth Thermal Printer";
          setNewPrinterName(label);
          toast.success(`Access granted for: ${label}`);
          return label;
        } catch (err: unknown) {
          const e = err as { name?: string };
          if (e?.name !== "NotFoundError") {
            toast.error("Bluetooth access was denied or cancelled.");
          }
          return null;
        }
      } else {
        toast.info("Web Bluetooth is not supported in this browser. Use Chrome/Edge or System Print.");
        return null;
      }
    }
    return null;
  };

  const handleSaveNewPrinter = async () => {
    let nameToUse = newPrinterName.trim();
    if (!nameToUse && (newPrinterMethod === "usb" || newPrinterMethod === "bluetooth")) {
      const detected = await handleRequestPrinterAccess();
      if (detected) nameToUse = detected;
    }

    if (!nameToUse) {
      toast.error("Please enter a name or grant device permission for this printer.");
      return;
    }

    const newId = `printer-${Date.now()}`;
    let detail = `${newPrinterPaper} thermal · `;
    if (newPrinterMethod === "usb") detail += "USB (ESC/POS)";
    else if (newPrinterMethod === "bluetooth") detail += "Bluetooth wireless";
    else if (newPrinterMethod === "network") detail += `Network (${newPrinterIp}:${newPrinterPort})`;
    else detail += "Browser print dialog";

    const newlyCreated: IConfiguredPrinter = {
      id: newId,
      name: nameToUse,
      detail,
      status: "ready",
      paperWidth: newPrinterPaper,
      connectionType: newPrinterMethod,
      ipAddress: newPrinterMethod === "network" ? newPrinterIp : undefined,
      autoCut: autoCutGlobal,
      drawerKick: drawerKickGlobal,
    };

    setPrinters((prev) => [...prev, newlyCreated]);
    setIsConnectOpen(false);
    setNewPrinterName("");
    toast.success(`Connected printer: ${newlyCreated.name}`);
  };

  const handleSetDefaultPrinter = (printerId: string) => {
    setPrinters((prev) =>
      prev.map((p) => ({
        ...p,
        isDefault: p.id === printerId,
      })),
    );
    toast.info("Default receipt printer updated.");
  };

  const handleRemovePrinter = (printerId: string) => {
    if (printerId === COUNTER_PRINTER_ID || printerId === BROWSER_PRINTER_ID) {
      toast.error("Standard system printer profiles cannot be deleted.");
      return;
    }
    setPrinters((prev) => prev.filter((p) => p.id !== printerId));
    toast.success("Printer configuration removed.");
  };

  const handleConfirmUnpair = async () => {
    if (!targetUnpairDevice) return;
    try {
      if (targetUnpairDevice.isCurrentBrowser) {
        onUnpairThisBrowser();
      }
      if (targetUnpairDevice.id) {
        await onRevokeDevice(targetUnpairDevice.id);
      }
      toast.success(`Till ${targetUnpairDevice.name} was unpaired.`);
      setTargetUnpairDevice(null);
    } catch {
      toast.error("Failed to unpair terminal device.");
    }
  };

  return (
    <main aria-labelledby={headingId} className="flex flex-col gap-8 pb-16">
      {/* Calibrated Test Receipt Print Portal */}
      {hydrated &&
        createPortal(
          <div className="shk-test-receipt-print" aria-hidden="true">
            <style>{`
              @media screen {
                .shk-test-receipt-print { display: none !important; }
              }
              @media print {
                @page { size: ${defaultPaperWidth === "80mm" ? 80 : 58}mm auto; margin: 0; }
                html, body {
                  margin: 0 !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                  min-height: 0 !important;
                  height: auto !important;
                  overflow: visible !important;
                  width: ${defaultPaperWidth === "80mm" ? 80 : 58}mm !important;
                }
                body > *:not(.shk-test-receipt-print) {
                  display: none !important;
                }
                .shk-test-receipt-print {
                  display: block !important;
                  width: ${defaultPaperWidth === "80mm" ? 80 : 58}mm !important;
                  max-width: ${defaultPaperWidth === "80mm" ? 80 : 58}mm !important;
                  margin: 0 auto !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                }
                .shk-test-receipt-slip {
                  width: ${defaultPaperWidth === "80mm" ? 80 : 58}mm !important;
                  max-width: ${defaultPaperWidth === "80mm" ? 80 : 58}mm !important;
                  box-sizing: border-box !important;
                  margin: 0 auto !important;
                  padding: 2.5mm 3.5mm !important;
                  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
                  font-size: ${defaultPaperWidth === "80mm" ? "9.5pt" : "8.5pt"} !important;
                  line-height: 1.35 !important;
                  color: #000000 !important;
                  background: #ffffff !important;
                  box-shadow: none !important;
                  border-radius: 0 !important;
                  break-inside: avoid;
                  page-break-inside: avoid;
                }
                .shk-test-receipt-print * {
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
              }
            `}</style>
            <div className="shk-test-receipt-slip">
              <div className="text-center font-bold text-base mb-2">{businessName}</div>
              <div className="text-center text-xs mb-3">HARDWARE TEST RECEIPT</div>
              <div className="border-t border-b border-dashed border-black py-1 my-2 text-[10px]">
                <div>DATE: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</div>
                <div>TERMINAL: {pairedDevice ? pairedDevice.name : "TEST TILL"}</div>
                <div>PAPER: {defaultPaperWidth.toUpperCase()} THERMAL ESC/POS</div>
              </div>
              <div className="py-2 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>1x Thermal Head Alignment</span>
                  <span>OK</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>1x Code Page / ESC/POS Font</span>
                  <span>OK</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>1x Auto-Cutter Function</span>
                  <span>OK</span>
                </div>
              </div>
              <div className="border-t border-black pt-2 mt-2 text-center text-[10px]">
                PRINTER IS CONFIGURED &amp; READY
              </div>
              <div className="text-center text-[9px] mt-2 font-mono">
                - - - - - - - - - - - - - - - - - - - -
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Header Banner */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-stone/15 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest">Hardware &amp; Peripherals</span>
          <h1 id={headingId} className="mt-1 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-charcoal">
            Devices &amp; Printers
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-charcoal-muted max-w-2xl leading-relaxed">
            Configure counter tills, tablets, and 80 mm / 58 mm thermal receipt printers. If a hardware printer fails, sales complete uninterrupted with digital receipts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleExecuteTestPrint(printers[0])}
            disabled={isTestPrinting !== null}
            icon={<FileText className="size-3.5" aria-hidden="true" />}
            className="flex-1 sm:flex-initial justify-center"
          >
            {isTestPrinting ? "Printing slip…" : "Test print"}
          </Button>

          <Button
            type="button"
            variant="dark"
            size="sm"
            onClick={() => setIsConnectOpen(true)}
            icon={<Plus className="size-3.5" aria-hidden="true" />}
            className="flex-1 sm:flex-initial justify-center"
          >
            Connect printer
          </Button>

          <PlanLimitNote guard={planLimit} />
          {planLimit?.reached && onPlanLimitReached ? (
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={onPlanLimitReached}
              icon={<Laptop className="size-3.5" aria-hidden="true" />}
              className="w-full sm:w-auto justify-center"
            >
              Pair till
            </Button>
          ) : (
            <ButtonLink
              href={ROUTES.DEVICE_PAIR}
              variant="forest"
              size="sm"
              icon={<Laptop className="size-3.5" aria-hidden="true" />}
              className="w-full sm:w-auto justify-center"
            >
              Pair till
            </ButtonLink>
          )}
        </div>
      </header>

      {/* Hardware Health Overview KPI Grid */}
      <section aria-label="Hardware Overview" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Card className="flex flex-col p-3.5 sm:p-5 shadow-xs border-stone/20">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-charcoal-muted uppercase tracking-wider">
            <span>This Browser</span>
            <Laptop className="size-3.5 sm:size-4 text-forest shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-1.5 sm:mt-2.5 font-display text-base sm:text-xl font-bold text-charcoal truncate">
            {pairedDevice ? pairedDevice.name : "Not paired"}
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-charcoal-muted flex items-center gap-1.5 truncate">
            {pairedDevice ? (
              <>
                <span className="size-2 rounded-full bg-forest shrink-0" aria-hidden="true" />
                <span className="truncate">{pairedDevice.branch_name}</span>
              </>
            ) : (
              <span className="truncate">Management mode</span>
            )}
          </div>
        </Card>

        <Card className="flex flex-col p-3.5 sm:p-5 shadow-xs border-stone/20">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-charcoal-muted uppercase tracking-wider">
            <span>Printers Online</span>
            <Printer className="size-3.5 sm:size-4 text-forest shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-1.5 sm:mt-2.5 font-display text-base sm:text-xl font-bold text-charcoal truncate">
            {printers.filter((p) => p.status === "ready").length} of {printers.length} ready
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-charcoal-muted truncate">
            {defaultPaperWidth} thermal format
          </div>
        </Card>

        <Card className="flex flex-col p-3.5 sm:p-5 shadow-xs border-stone/20">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-charcoal-muted uppercase tracking-wider">
            <span>Synced Tills</span>
            <MonitorSmartphone className="size-3.5 sm:size-4 text-forest shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-1.5 sm:mt-2.5 font-display text-base sm:text-xl font-bold text-charcoal truncate">
            {devices.filter((d) => !d.revoked && !(d as unknown as { is_revoked?: boolean; revoked_at?: string }).is_revoked && !(d as unknown as { is_revoked?: boolean; revoked_at?: string }).revoked_at).length > 0
              ? devices.filter((d) => !d.revoked && !(d as unknown as { is_revoked?: boolean; revoked_at?: string }).is_revoked && !(d as unknown as { is_revoked?: boolean; revoked_at?: string }).revoked_at).length
              : (pairedDevice ? 1 : 0)}{" "}
            Active
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-charcoal-muted truncate">
            Isolated series
          </div>
        </Card>

        <Card className="flex flex-col p-3.5 sm:p-5 shadow-xs border-stone/20">
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-charcoal-muted uppercase tracking-wider">
            <span>Digital Backup</span>
            <ShieldCheck className="size-3.5 sm:size-4 text-forest shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-1.5 sm:mt-2.5 font-display text-base sm:text-xl font-bold text-charcoal truncate">
            Zero-Loss Active
          </div>
          <div className="mt-1 text-[11px] sm:text-xs text-charcoal-muted truncate">
            SMS / Email / PDF
          </div>
        </Card>
      </section>

      {/* CURRENT BROWSER STATUS CARD */}
      <section aria-labelledby="till-status-title">
        {pairedDevice ? (
          <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 p-4 sm:p-6 bg-mint/10 border-forest/20 shadow-xs">
            <div className="flex flex-col gap-2.5 sm:gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-2xl bg-mint text-mint-ink shadow-xs">
                  <ShieldCheck className="size-5 sm:size-6" aria-hidden="true" />
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 id="till-status-title" className="font-display text-base sm:text-lg lg:text-xl font-extrabold text-charcoal">
                    This browser is registered as {pairedDevice.name}
                  </h2>
                  <Badge variant="success" className="font-bold text-[10px] sm:text-xs">
                    Active Till
                  </Badge>
                </div>
              </div>
              <div className="w-full">
                <p className="text-xs sm:text-sm text-charcoal-muted">
                  Assigned to <strong className="text-charcoal">{pairedDevice.branch_name}</strong> ({businessName}). Paired on {formatDateTime(pairedDevice.paired_at)}.
                </p>
                <p className="mt-1.5 text-xs text-charcoal/80 flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-forest shrink-0" aria-hidden="true" />
                  <span>Cashiers unlock this screen using their secure 4–6 digit PIN code.</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 sm:self-center w-full sm:w-auto">
              <Button
                type="button"
                variant="accent"
                size="default"
                onClick={onOpenTill}
                icon={<LockKeyhole className="size-4" aria-hidden="true" />}
                className="w-full sm:w-auto justify-center"
              >
                Lock &amp; open till
              </Button>
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={() =>
                  setTargetUnpairDevice({
                    id: pairedDevice.device_id,
                    name: pairedDevice.name,
                    isCurrentBrowser: true,
                  })
                }
                icon={<Unlink className="size-4" aria-hidden="true" />}
                className="w-full sm:w-auto justify-center text-ember hover:bg-ember/10"
              >
                Unpair till
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 p-4 sm:p-6 bg-sand/40 border-stone/20 shadow-xs">
            <div className="flex flex-col gap-2 sm:gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-2xl bg-stone/20 text-charcoal shadow-xs">
                  <Laptop className="size-5 sm:size-6" aria-hidden="true" />
                </span>
                <h2 id="till-status-title" className="font-display text-base sm:text-lg lg:text-xl font-extrabold text-charcoal">
                  Turn this browser into a counter till
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-charcoal-muted max-w-xl">
                Pair this computer or tablet to your branch so cashiers can unlock the register with their PIN without needing your owner password.
              </p>
            </div>

            <ButtonLink
              href={ROUTES.DEVICE_PAIR}
              variant="forest"
              size="default"
              icon={<Plus className="size-4" aria-hidden="true" />}
              className="w-full sm:w-auto justify-center"
            >
              Pair this device now
            </ButtonLink>
          </Card>
        )}
      </section>

      {/* SECTION: THERMAL RECEIPT PRINTERS */}
      <section aria-labelledby="printers-section-title" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
        <div>
          <h2 id="printers-section-title" className="flex items-center gap-2 font-display text-lg font-bold text-charcoal">
            <Printer className="size-5 text-forest" aria-hidden="true" />
            <span>Thermal Receipt Printers</span>
          </h2>
          <p className="mt-1.5 text-xs text-charcoal-muted leading-relaxed">
            Standard 80 mm and compact 58 mm printers. Connected via USB ESC/POS, Web Bluetooth, or local raw network TCP.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Printers List */}
          <div className="grid grid-cols-1 gap-4">
            {printers.map((printer) => {
              const isReady = printer.status === "ready";
              const isOffline = printer.status === "offline";
              const isPaperOut = printer.status === "paper_out";

              return (
                <Card
                  key={printer.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border-stone/20 shadow-xs hover:border-forest/30 transition-colors"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex size-10 sm:size-11 shrink-0 items-center justify-center rounded-2xl shadow-xs",
                          isReady
                            ? "bg-mint/20 text-forest"
                            : isOffline
                              ? "bg-amber-100 text-amber-800"
                              : "bg-orange-100 text-orange-800",
                        )}
                      >
                        {printer.connectionType === "bluetooth" ? (
                          <Bluetooth className="size-5" aria-hidden="true" />
                        ) : printer.connectionType === "network" ? (
                          <Wifi className="size-5" aria-hidden="true" />
                        ) : printer.connectionType === "browser" ? (
                          <Printer className="size-5" aria-hidden="true" />
                        ) : (
                          <Usb className="size-5" aria-hidden="true" />
                        )}
                      </span>

                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <h3 className="font-display text-base font-bold text-charcoal">{printer.name}</h3>
                        {printer.isDefault && (
                          <Badge variant="forest" className="text-[10px] uppercase font-bold tracking-wider">
                            Default
                          </Badge>
                        )}
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                            isReady
                              ? "bg-mint/20 text-forest"
                              : isOffline
                                ? "bg-amber-100 text-amber-800"
                                : "bg-orange-100 text-orange-800",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              isReady ? "bg-forest animate-pulse" : isOffline ? "bg-amber-600" : "bg-orange-600",
                            )}
                            aria-hidden="true"
                          />
                          {isReady ? "Ready" : isOffline ? "Disconnected" : "Out of paper"}
                        </span>
                      </div>
                    </div>

                    <div className="w-full flex flex-col gap-1.5 pt-0.5">
                      <p className="text-xs text-charcoal-muted">{printer.detail}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-muted">
                        <span className="font-medium">Width: {printer.paperWidth}</span>
                        <span>Auto-cut: {printer.autoCut ? "Yes" : "No"}</span>
                        <span>Cash drawer kick: {printer.drawerKick ? "Yes" : "No"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:self-center flex-wrap pt-3 sm:pt-0 border-t sm:border-t-0 border-stone/10 w-full sm:w-auto">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleExecuteTestPrint(printer)}
                      disabled={isTestPrinting === printer.id}
                      icon={<Printer className="size-3.5" aria-hidden="true" />}
                      className="flex-1 sm:flex-initial justify-center"
                    >
                      {isTestPrinting === printer.id ? "Printing…" : "Test print"}
                    </Button>

                    {!printer.isDefault && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefaultPrinter(printer.id)}
                        className="text-xs flex-1 sm:flex-initial justify-center"
                      >
                        Set as default
                      </Button>
                    )}

                    {printer.id !== COUNTER_PRINTER_ID && printer.id !== BROWSER_PRINTER_ID && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleRemovePrinter(printer.id)}
                        className="text-ember hover:bg-ember/10"
                        aria-label={`Remove printer ${printer.name}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Global Receipt Preferences Card */}
          <Card className="p-6 border-stone/20 shadow-xs flex flex-col gap-4">
            <h3 className="font-display text-sm font-bold text-charcoal flex items-center gap-2">
              <Settings2 className="size-4 text-forest" aria-hidden="true" />
              <span>Hardware Print Preferences</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 items-end gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1.5">Standard Roll Width</label>
                <Select
                  value={defaultPaperWidth}
                  onValueChange={(val) => setDefaultPaperWidth(val as TPaperWidth)}
                >
                  <SelectTrigger className="h-10 text-xs">
                    <SelectValue placeholder="Paper width" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="80mm">80 mm (Standard POS roll)</SelectItem>
                    <SelectItem value="58mm">58 mm (Compact mobile roll)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pb-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-charcoal cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={autoCutGlobal}
                    onChange={(e) => setAutoCutGlobal(e.target.checked)}
                    className="size-4 rounded accent-forest cursor-pointer"
                  />
                  <span>Auto-cut receipt</span>
                </label>
              </div>

              <div className="pb-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold text-charcoal cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={drawerKickGlobal}
                    onChange={(e) => setDrawerKickGlobal(e.target.checked)}
                    className="size-4 rounded accent-forest cursor-pointer"
                  />
                  <span>Kick cash drawer</span>
                </label>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* SECTION: REGISTERED TILLS & TERMINALS DIRECTORY */}
      <section aria-labelledby="tills-table-title" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
        <div>
          <h2 id="tills-table-title" className="flex items-center gap-2 font-display text-lg font-bold text-charcoal">
            <Laptop className="size-5 text-forest" aria-hidden="true" />
            <span>Synced Tills &amp; Registers</span>
          </h2>
          <p className="mt-1.5 text-xs text-charcoal-muted leading-relaxed">
            Registered point of sale terminals across all branches. Each device maintains an offline outbox and signs sales cryptographically.
          </p>

          <ButtonLink
            href={ROUTES.DEVICE_PAIR}
            variant="forest"
            size="sm"
            className="mt-4 w-full sm:w-auto"
            icon={<Plus className="size-3.5" aria-hidden="true" />}
          >
            Pair new till
          </ButtonLink>
        </div>

        {/* Mobile cards view */}
        <div className="flex flex-col gap-3 sm:hidden">
          {isLoading ? (
            <Card className="p-6 text-center text-xs text-charcoal-muted border-stone/20">
              <RefreshCw className="size-4 animate-spin inline-block mr-2 text-forest" />
              Loading till registry…
            </Card>
          ) : devices.length === 0 ? (
            <Card className="p-6 text-center text-xs text-charcoal-muted border-stone/20">
              {pairedDevice ? (
                <div className="flex flex-col items-center gap-2">
                  <p>Currently 1 till registered ({pairedDevice.name}).</p>
                  <ButtonLink href={ROUTES.DEVICE_PAIR} variant="outline" size="sm">
                    Pair another till
                  </ButtonLink>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <p>No registered tills yet. Pair your first counter terminal.</p>
                  <ButtonLink href={ROUTES.DEVICE_PAIR} variant="forest" size="sm">
                    Pair first till
                  </ButtonLink>
                </div>
              )}
            </Card>
          ) : (
            devices.map((device) => {
              const devId = (device as unknown as { id?: string }).id ?? device.device_id ?? "";
              const isRevoked = Boolean(device.revoked || (device as unknown as { is_revoked?: boolean; revoked_at?: string }).is_revoked || (device as unknown as { is_revoked?: boolean; revoked_at?: string }).revoked_at);
              const isThisBrowser = Boolean(
                pairedDevice && (devId === pairedDevice.device_id || device.name === pairedDevice.name)
              );
              return (
                <Card
                  key={devId || device.name}
                  className={cn(
                    "flex flex-col gap-3 p-4 border-stone/20 shadow-xs",
                    isRevoked ? "bg-stone/5 opacity-70" : "bg-white",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn("font-bold text-sm text-charcoal", isRevoked && "line-through text-stone")}>
                          {device.name}
                        </span>
                        {isThisBrowser && !isRevoked && (
                          <span className="inline-flex items-center rounded-md bg-mint/30 px-2 py-0.5 text-[10px] font-bold text-forest">
                            This browser
                          </span>
                        )}
                        {isRevoked && (
                          <span className="inline-flex items-center rounded-md bg-stone/20 px-2 py-0.5 text-[10px] font-bold text-stone">
                            Unpaired
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-charcoal-muted mt-0.5">
                        {device.app_version ? `Version ${device.app_version}` : "Web Counter Register"}
                      </div>
                    </div>

                    <div>
                      {isRevoked ? (
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold bg-stone/20 text-stone">
                          Unpaired
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            device.online
                              ? device.pending_conflicts_count > 0
                                ? "bg-amber-100 text-amber-800"
                                : "bg-mint/20 text-forest"
                              : "bg-ember/15 text-ember",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              device.online ? "bg-forest" : "bg-ember",
                            )}
                            aria-hidden="true"
                          />
                          {device.online
                            ? device.pending_conflicts_count > 0
                              ? `${device.pending_conflicts_count} queued`
                              : "Online"
                            : "Offline"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-charcoal-muted border-t border-stone/10 pt-2.5">
                    <span>{device.mode === "cloud" ? "Cloud Register" : "Dual-Mode Terminal"}</span>
                    <span>{device.mode === "cloud" ? "Live Cloud Sync" : "Edge Lease"}</span>
                  </div>

                  {!isRevoked && (
                    <div className="flex items-center justify-end pt-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setTargetUnpairDevice({
                            id: devId,
                            name: device.name,
                            isCurrentBrowser: isThisBrowser,
                          })
                        }
                        className="text-xs text-ember hover:bg-ember/10 h-8"
                      >
                        Unpair this till
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>

        {/* Desktop table view */}
        <Card className="hidden sm:block overflow-hidden border-stone/20 shadow-xs p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm" aria-label="Synced tills directory">
              <thead className="border-b border-charcoal/10 bg-sand/40 text-[0.6875rem] font-bold text-charcoal-muted uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Terminal</th>
                  <th className="px-5 py-3.5">Station Type</th>
                  <th className="px-5 py-3.5">Sync Mode</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs text-charcoal-muted">
                      <RefreshCw className="size-4 animate-spin inline-block mr-2 text-forest" />
                      Loading till registry…
                    </td>
                  </tr>
                ) : devices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-xs text-charcoal-muted">
                      {pairedDevice ? (
                        <div className="flex flex-col items-center gap-1.5">
                          <p>Currently 1 till registered ({pairedDevice.name}).</p>
                          <ButtonLink href={ROUTES.DEVICE_PAIR} variant="outline" size="sm" className="mt-1">
                            Pair another till
                          </ButtonLink>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1.5">
                          <p>No registered tills yet. Pair your first counter terminal.</p>
                          <ButtonLink href={ROUTES.DEVICE_PAIR} variant="forest" size="sm" className="mt-1">
                            Pair first till
                          </ButtonLink>
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  devices.map((device) => {
                    const devId = (device as unknown as { id?: string }).id ?? device.device_id ?? "";
                    const isRevoked = Boolean(device.revoked || (device as unknown as { is_revoked?: boolean; revoked_at?: string }).is_revoked || (device as unknown as { is_revoked?: boolean; revoked_at?: string }).revoked_at);
                    const isThisBrowser = Boolean(
                      pairedDevice && (devId === pairedDevice.device_id || device.name === pairedDevice.name)
                    );
                    return (
                      <tr key={devId || device.name} className={cn("transition-colors", isRevoked ? "bg-stone/5 opacity-70" : "hover:bg-sand/20")}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className={cn("font-bold text-charcoal", isRevoked && "line-through text-stone")}>{device.name}</span>
                            {isThisBrowser && !isRevoked && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-mint/30 px-2 py-0.5 text-[10px] font-bold text-forest">
                                This browser (Paired)
                              </span>
                            )}
                            {isRevoked && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-stone/20 px-2 py-0.5 text-[10px] font-bold text-stone">
                                Unpaired
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-charcoal-muted">
                            {device.app_version ? `Version ${device.app_version}` : "Web Counter Register"}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                          {device.mode === "cloud" ? "Cloud Register" : "Dual-Mode Terminal"}
                        </td>
                        <td className="px-5 py-4 text-xs capitalize text-charcoal-muted">
                          {device.mode === "cloud" ? "Live Cloud Sync" : "Local Edge Lease"}
                        </td>
                      <td className="px-5 py-4">
                        {isRevoked ? (
                          <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-stone/20 text-stone">
                            <span className="size-1.5 rounded-full bg-stone" aria-hidden="true" />
                            Unpaired
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                              device.online
                                ? device.pending_conflicts_count > 0
                                ? "bg-amber-100 text-amber-800"
                                : "bg-mint/20 text-forest"
                              : "bg-ember/15 text-ember",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              device.online ? "bg-forest" : "bg-ember",
                            )}
                            aria-hidden="true"
                          />
                          {device.online
                            ? device.pending_conflicts_count > 0
                              ? `${device.pending_conflicts_count} queued`
                              : "Online & Synced"
                            : "Offline"}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {isRevoked ? (
                        <span className="text-xs text-stone italic">Unpaired</span>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setTargetUnpairDevice({
                              id: devId,
                              name: device.name,
                              isCurrentBrowser: isThisBrowser,
                            })
                          }
                          className="text-xs text-ember hover:bg-ember/10"
                        >
                          Unpair
                        </Button>
                      )}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
      </section>

      {/* CONNECT PRINTER MODAL */}
      <Dialog open={isConnectOpen} onOpenChange={setIsConnectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">Connect Thermal Printer</DialogTitle>
            <DialogDescription className="text-xs text-charcoal-muted">
              Add a physical receipt or kitchen printer to your point-of-sale hardware setup.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-3">
            <div>
              <label htmlFor="printer-method" className="block text-xs font-bold text-charcoal mb-1.5">
                Connection Interface
              </label>
              <Select
                value={newPrinterMethod}
                onValueChange={(val) => setNewPrinterMethod(val as TPrinterConnectionMethod)}
              >
                <SelectTrigger id="printer-method" className="h-10 text-xs">
                  <SelectValue placeholder="Choose method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="usb">USB (WebUSB / Native ESC/POS)</SelectItem>
                  <SelectItem value="bluetooth">Bluetooth (Wireless POS Printer)</SelectItem>
                  <SelectItem value="network">Network IP (Ethernet / WiFi RAW 9100)</SelectItem>
                  <SelectItem value="browser">System Print Dialog (OS Driver)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label htmlFor="printer-name-input" className="block text-xs font-bold text-charcoal mb-1.5">
                Printer Name / Label
              </label>
              <Input
                id="printer-name-input"
                placeholder="e.g. Counter 2 Printer or Kitchen Grill"
                value={newPrinterName}
                onChange={(e) => setNewPrinterName(e.target.value)}
                className="h-10 text-xs"
              />
            </div>

            <div>
              <label htmlFor="printer-paper-input" className="block text-xs font-bold text-charcoal mb-1.5">
                Thermal Paper Width
              </label>
              <Select
                value={newPrinterPaper}
                onValueChange={(val) => setNewPrinterPaper(val as TPaperWidth)}
              >
                <SelectTrigger id="printer-paper-input" className="h-10 text-xs">
                  <SelectValue placeholder="Paper width" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="80mm">80 mm (Standard receipt roll)</SelectItem>
                  <SelectItem value="58mm">58 mm (Compact mobile roll)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newPrinterMethod === "network" && (
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label htmlFor="printer-ip-input" className="block text-xs font-bold text-charcoal mb-1.5">
                    Printer IP Address
                  </label>
                  <Input
                    id="printer-ip-input"
                    placeholder="192.168.1.100"
                    value={newPrinterIp}
                    onChange={(e) => setNewPrinterIp(e.target.value)}
                    className="h-10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="printer-port-input" className="block text-xs font-bold text-charcoal mb-1.5">
                    Port
                  </label>
                  <Input
                    id="printer-port-input"
                    placeholder="9100"
                    value={newPrinterPort}
                    onChange={(e) => setNewPrinterPort(e.target.value)}
                    className="h-10 text-xs font-mono"
                  />
                </div>
              </div>
            )}

            {newPrinterMethod === "usb" && (
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRequestPrinterAccess}
                  icon={<Usb className="size-4 text-forest" aria-hidden="true" />}
                  className="w-full justify-center h-10 font-bold"
                >
                  Request USB Device Access
                </Button>
                <p className="text-xs text-charcoal-muted bg-sand/50 p-2.5 rounded-xl border border-charcoal/10">
                  Select your thermal receipt printer from the browser&apos;s device picker. Epson TM, Star, Xprinter, and standard ESC/POS printers are supported.
                </p>
              </div>
            )}

            {newPrinterMethod === "bluetooth" && (
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRequestPrinterAccess}
                  icon={<Bluetooth className="size-4 text-forest" aria-hidden="true" />}
                  className="w-full justify-center h-10 font-bold"
                >
                  Scan Bluetooth Printers
                </Button>
                <p className="text-xs text-charcoal-muted bg-sand/50 p-2.5 rounded-xl border border-charcoal/10">
                  Turn on pairing on your mobile wireless printer, then click above to pair with this browser.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => setIsConnectOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="forest"
              size="default"
              onClick={handleSaveNewPrinter}
              icon={<CheckCircle2 className="size-4" aria-hidden="true" />}
            >
              Connect &amp; save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CONFIRM UNPAIR DEVICE MODAL */}
      <ConfirmDialog
        open={targetUnpairDevice !== null}
        onOpenChange={(open) => !open && setTargetUnpairDevice(null)}
        title={`Unpair till ${targetUnpairDevice?.name ?? ""}?`}
        description="This terminal will no longer be authorized to sign sales or sync offline transactions. Cashiers will be signed out on this till."
        confirmLabel="Unpair till"
        cancelLabel="Keep paired"
        variant="destructive"
        isPending={isRevokingDevice}
        onConfirm={handleConfirmUnpair}
      />
    </main>
  );
}
