"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { describePosError, formatMoney, queryKeys } from "@/lib";
import { confirmManualClaimRequest, dismissManualClaimRequest, listManualClaimsRequest } from "@/services/pos-sell.service";

export function ManualClaimDialog({ orderId, currency, enabled }: { orderId: string | null; currency: string; enabled: boolean }) {
  const queryClient = useQueryClient();
  const key = ["pos", "manual-claims", orderId] as const;
  const claims = useQuery({
    queryKey: key,
    queryFn: () => listManualClaimsRequest(orderId as string),
    enabled: enabled && orderId !== null,
    refetchInterval: 3000,
  });
  const [reference, setReference] = useState("");
  const claim = claims.data?.[0];
  const done = () => {
    setReference("");
    void queryClient.invalidateQueries({ queryKey: key });
    void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
  };
  const confirm = useMutation({ mutationFn: confirmManualClaimRequest, onSuccess: done });
  const dismiss = useMutation({ mutationFn: dismissManualClaimRequest, onSuccess: done });
  const busy = confirm.isPending || dismiss.isPending;
  const error = confirm.isError ? describePosError(confirm.error) : dismiss.isError ? describePosError(dismiss.error) : null;

  return (
    <Dialog open={!!claim} onOpenChange={() => undefined}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Customer says they paid by MoMo</DialogTitle>
          <DialogDescription>
            Check your MoMo for {claim ? formatMoney(claim.amount_minor, currency) : ""}, then enter the transaction ID from the message.
          </DialogDescription>
        </DialogHeader>
        <Input
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder="Transaction ID"
          aria-label="Transaction ID"
          autoFocus
        />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={() => claim && dismiss.mutate({ orderId: orderId as string, claimId: claim.id })}>
            Not received
          </Button>
          <Button
            variant="forest"
            disabled={busy || reference.trim().length < 4}
            onClick={() => claim && confirm.mutate({ orderId: orderId as string, claimId: claim.id, reference: reference.trim() })}
          >
            {confirm.isPending ? "Recording…" : "Confirm payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
