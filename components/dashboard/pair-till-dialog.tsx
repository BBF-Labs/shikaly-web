"use client";

import { Clock, LoaderCircle, MonitorSmartphone, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { QrCode } from "@/components/display/qr-code";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { IBranch, ITillPairingCode } from "@/interface";
import { pairingCodeGroups, secondsUntil, tillClaimUrl } from "@/lib";
import { formatCountdown } from "@/lib/utils";

export interface PairTillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branches: IBranch[];
  defaultBranchId: string;
  pairingCode: ITillPairingCode | null;
  pending: boolean;
  error: string | null;
  onGenerate: (values: { branchId: string; tillName: string | null }) => void;
}

const LABEL_CLASS = "mb-1.5 block text-sm font-semibold text-(--lp-ink,var(--ink))";

function useSecondsLeft(expiresAt: string | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!expiresAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);
  return expiresAt ? secondsUntil(expiresAt, now) : 0;
}

export function PairTillDialog({
  open,
  onOpenChange,
  branches,
  defaultBranchId,
  pairingCode,
  pending,
  error,
  onGenerate,
}: PairTillDialogProps) {
  const [branchId, setBranchId] = useState(defaultBranchId);
  const [tillName, setTillName] = useState("");
  const [origin, setOrigin] = useState("");
  const secondsLeft = useSecondsLeft(pairingCode?.expires_at ?? null);
  const expired = !!pairingCode && secondsLeft === 0;

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const effectiveBranchId = branchId || defaultBranchId || branches[0]?.id || "";
  const selectedBranch = branches.find((branch) => branch.id === effectiveBranchId);
  const generate = () => onGenerate({ branchId: effectiveBranchId, tillName: tillName.trim() || null });
  const [first, second] = pairingCode ? pairingCodeGroups(pairingCode.code) : ["", ""];

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-(--lp-ink,var(--ink))">Pair a till</DialogTitle>
          <DialogDescription className="text-sm text-(--lp-muted,var(--muted))">
            {pairingCode
              ? `On the till, open ${origin ? `${origin.replace(/^https?:\/\//, "")}/till` : "/till"} and enter this code, or scan it. Anyone with the code can pair, so share it only with the till.`
              : "Choose the branch. You'll get a one-time code to type in, or scan, on the new till."}
          </DialogDescription>
        </DialogHeader>

        {pairingCode ? (
          <div className="flex flex-col items-center gap-4">
            <p
              aria-label={`Pairing code ${first} ${second}`}
              className={
                expired
                  ? "font-mono text-4xl font-bold tracking-[0.18em] text-(--lp-muted,var(--muted)) line-through sm:text-5xl"
                  : "font-mono text-4xl font-bold tracking-[0.18em] text-(--lp-ink,var(--ink)) sm:text-5xl"
              }
            >
              {first}
              <span aria-hidden="true" className="px-2 text-(--lp-muted,var(--muted))">
                -
              </span>
              {second}
            </p>
            {!expired && origin && (
              <QrCode value={tillClaimUrl(origin, pairingCode.code)} size={200} label="QR code that opens the till pairing page" />
            )}
            <p className="flex items-center gap-2 text-sm text-(--lp-muted,var(--muted))" aria-live="polite">
              <Clock className="size-4" aria-hidden="true" />
              {expired
                ? "This code has expired. Get a new one."
                : `${pairingCode.till_name ?? "New till"} at ${pairingCode.branch.name} · expires in ${formatCountdown(secondsLeft)}`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="pair-till-branch" className={LABEL_CLASS}>
                Branch
              </label>
              <Select value={effectiveBranchId} onValueChange={(value) => value && setBranchId(value)}>
                <SelectTrigger id="pair-till-branch">
                  <SelectValue placeholder={branches.length === 0 ? "Loading branches…" : "Choose a branch"}>
                    {selectedBranch ? `${selectedBranch.name}${selectedBranch.is_main ? " (main)" : ""}` : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                      {branch.is_main ? " (main)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label htmlFor="pair-till-name" className={LABEL_CLASS}>
                Till name (optional)
              </label>
              <Input
                id="pair-till-name"
                value={tillName}
                onChange={(event) => setTillName(event.target.value)}
                placeholder="e.g. Counter Till 1"
                maxLength={60}
              />
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        <DialogFooter className="gap-2 sm:justify-end">
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => onOpenChange(false)}>
            {pairingCode ? "Done" : "Cancel"}
          </Button>
          <Button
            type="button"
            variant="dark"
            size="sm"
            disabled={pending || !effectiveBranchId}
            onClick={generate}
            icon={
              pending ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : pairingCode ? (
                <RefreshCw aria-hidden="true" />
              ) : (
                <MonitorSmartphone aria-hidden="true" />
              )
            }
          >
            {pairingCode ? "New code" : "Get pairing code"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
