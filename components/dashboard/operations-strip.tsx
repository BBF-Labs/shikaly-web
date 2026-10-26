"use client";

import { Boxes, CheckSquare, Laptop, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";

import { useApprovalRequestsQuery } from "@/hooks/use-approvals";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useShiftsQuery } from "@/hooks/use-shifts";
import type { IAuthority } from "@/interface";
import { canViewApprovals, canViewShifts, canViewStock, ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export interface OperationsStripProps {
  authorities?: IAuthority[];
  lowStockCount: number;
  online: boolean;
  pendingSync: number;
}

function Block({ href, icon, label, value, note, attention }: { href?: string; icon: React.ReactNode; label: string; value: string; note: string; attention?: boolean }) {
  const classes = cn(
    "flex min-h-28 min-w-0 flex-col justify-between gap-3 rounded-[1.25rem] p-4 text-left",
    attention ? "bg-(--lp-ember) text-(--lp-ember-ink)" : "bg-(--lp-surface) text-(--lp-ink)",
  );
  const body = (
    <>
      <span className="flex items-center gap-2 text-base font-medium opacity-80 [&_svg]:size-4.5">
        {icon}
        {label}
      </span>
      <span>
        <span className="block text-2xl leading-none font-semibold tracking-tight tabular-nums">{value}</span>
        <span className="mt-1 block text-sm opacity-80">{note}</span>
      </span>
    </>
  );
  return href ? (
    <Link href={href} className={cn(classes, "outline-none transition-[filter,transform] duration-150 hover:brightness-[1.03] active:scale-[0.99] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30")}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}

/** What needs doing right now: stock, approvals, open tills and the sync queue. Each block shows only with its permission. */
export function OperationsStrip({ authorities, lowStockCount, online, pendingSync }: OperationsStripProps) {
  const { hasDrawerShifts } = useBusinessCapabilities();
  const showApprovals = canViewApprovals(authorities);
  const showShifts = hasDrawerShifts && canViewShifts(authorities);
  const approvals = useApprovalRequestsQuery({ status: "pending" });
  const shifts = useShiftsQuery({ status: "open" });
  const pendingApprovals = approvals.data?.length ?? 0;
  const openTills = (shifts.data ?? []).filter((shift) => shift.status === "open").length;

  return (
    <section aria-label="Needs attention" className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      {canViewStock(authorities) && (
        <Block
          href={ROUTES.INVENTORY}
          icon={<Boxes aria-hidden="true" />}
          label="Low stock"
          value={String(lowStockCount)}
          note={lowStockCount === 0 ? "Everything is above its reorder level" : lowStockCount === 1 ? "item to reorder" : "items to reorder"}
          attention={lowStockCount > 0}
        />
      )}
      {showApprovals && (
        <Block
          href={ROUTES.APPROVALS}
          icon={<CheckSquare aria-hidden="true" />}
          label="Approvals"
          value={String(pendingApprovals)}
          note={pendingApprovals === 0 ? "Nothing waiting for a decision" : "waiting for a decision"}
          attention={pendingApprovals > 0}
        />
      )}
      {showShifts && (
        <Block
          href={ROUTES.SHIFTS}
          icon={<Laptop aria-hidden="true" />}
          label="Open tills"
          value={String(openTills)}
          note={openTills === 0 ? "No shift is open" : openTills === 1 ? "shift in progress" : "shifts in progress"}
        />
      )}
      <Block
        icon={online ? <Wifi aria-hidden="true" /> : <WifiOff aria-hidden="true" />}
        label="Sync"
        value={online ? (pendingSync === 0 ? "Up to date" : `${pendingSync} waiting`) : "Offline"}
        note={online ? (pendingSync === 0 ? "Every sale is saved" : "sales will sync shortly") : "Sales are saved on the till"}
        attention={!online || pendingSync > 0}
      />
    </section>
  );
}
