"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DashboardHome, type ISetupTask, type ITodaySummary, type TQuickActionId } from "@/components/dashboard";
import { useProfileQuery } from "@/hooks/use-profile";
import { useDailySalesReportQuery } from "@/hooks/use-reports";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { TMembershipRole } from "@/interface";
import { ROUTES, SCOPE_ALL_VALUE, useScopeStore } from "@/lib";
import { formatDate } from "@/lib/utils";

/** Roles that see the Card & MoMo payouts card (they're the ones who can verify the business). */
const PAYOUT_ROLES: TMembershipRole[] = ["owner", "business_administrator"];
/** Branch-bound staff sell and count stock; setting the business up isn't theirs to do. */
const SETUP_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

/** The task that opens payout verification. */
const PAYOUTS_TASK_ID = "turn_on_payouts";

/** A brand-new shop's first-week tasks. */
const SETUP_TASKS: ISetupTask[] = [
  {
    id: "add_product",
    title: "Add your first product",
    description: "Name, price and barcode. Scan it or type it in.",
    done: false,
  },
  {
    id: "first_sale",
    title: "Make your first sale",
    description: "Ring it up in cash or MoMo and print the receipt.",
    done: false,
  },
  {
    id: "invite_cashier",
    title: "Invite a cashier",
    description: "They sign in with a PIN and only see their branch.",
    done: false,
  },
  {
    id: "connect_printer",
    title: "Connect a receipt printer",
    description: "Any 58 mm or 80 mm Bluetooth or USB thermal printer.",
    done: false,
  },
  {
    id: "turn_on_payouts",
    title: "Turn on card & MoMo payouts",
    description: "Verify your business to settle Paystack payments to your bank.",
    done: false,
  },
];

/** Nothing has been sold yet: the sales endpoints arrive with the till. */
const EMPTY_TODAY: ITodaySummary = { salesMinor: 0, orders: 0, cashMinor: 0, momoMinor: 0 };

const MORNING_ENDS_AT_HOUR = 12;
const AFTERNOON_ENDS_AT_HOUR = 17;

function greetingFor(hour: number): string {
  if (hour < MORNING_ENDS_AT_HOUR) return "Good morning";
  if (hour < AFTERNOON_ENDS_AT_HOUR) return "Good afternoon";
  return "Good evening";
}

/**
 * Journey 1, screen 4: the owner lands on a dashboard that already lets them sell. The group layout
 * has resolved the business and branch before this renders.
 */
export default function DashboardPage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const profile = useProfileQuery();
  const branches = useBranchesQuery(businessId);

  const dailySalesQuery = useDailySalesReportQuery(
    branchId && branchId !== SCOPE_ALL_VALUE ? { branch_id: branchId } : {},
  );

  const todaySummary: ITodaySummary = useMemo(() => {
    const records = dailySalesQuery.data;
    if (!records || records.length === 0) return EMPTY_TODAY;
    const latest = records[records.length - 1];
    return {
      salesMinor: latest.gross_sales_minor ?? 0,
      orders: latest.sales_count ?? 0,
      cashMinor: latest.cash_minor ?? 0,
      momoMinor: latest.momo_minor ?? 0,
    };
  }, [dailySalesQuery.data]);

  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const firstName = profile.data?.name.trim().split(/\s+/)[0] || "there";
  const scopeLabel =
    branchId === SCOPE_ALL_VALUE
      ? "All branches"
      : (branches.data?.find((branch) => branch.id === branchId)?.name ?? "This branch");
  const now = new Date();

  const handleTaskSelect = (taskId: string) => {
    switch (taskId) {
      case "add_product":
        router.push(ROUTES.INVENTORY);
        break;
      case "first_sale":
        router.push(ROUTES.POS);
        break;
      case "invite_cashier":
        router.push(ROUTES.STAFF);
        break;
      case "connect_printer":
        router.push(`${ROUTES.SETTINGS}#dev`);
        break;
      case PAYOUTS_TASK_ID:
        router.push(ROUTES.PAYOUTS);
        break;
      default:
        toast.info("Opening setup task...");
    }
  };

  const handleQuickAction = (id: TQuickActionId) => {
    switch (id) {
      case "new_sale":
        router.push(ROUTES.POS);
        break;
      case "add_product":
      case "receive_stock":
        router.push(ROUTES.INVENTORY);
        break;
      case "print_labels":
        router.push(ROUTES.LABELS);
        break;
    }
  };

  return (
    <DashboardHome
      firstName={firstName}
      greeting={greetingFor(now.getHours())}
      dateLabel={formatDate(now.toISOString())}
      businessName={membership?.name ?? "Your shop"}
      scopeLabel={scopeLabel}
      role={membership?.role ?? "owner"}
      today={todaySummary}
      tasks={SETUP_TASKS}
      showSetup={!!membership && SETUP_ROLES.includes(membership.role)}
      showPayouts={!!membership && PAYOUT_ROLES.includes(membership.role)}
      onTaskSelect={handleTaskSelect}
      onQuickAction={handleQuickAction}
      onStartVerification={() => router.push(ROUTES.PAYOUTS)}
      onViewInventory={() => router.push(ROUTES.INVENTORY)}
    />
  );
}
