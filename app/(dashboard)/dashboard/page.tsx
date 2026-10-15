"use client";

import { toast } from "sonner";

import { DashboardHome, type ISetupTask, type ITodaySummary, type TQuickActionId } from "@/components/dashboard";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { TMembershipRole } from "@/interface";
import { SCOPE_ALL_VALUE, useScopeStore } from "@/lib";
import { formatDate } from "@/lib/utils";

/** Roles that see the Card & MoMo payouts card (they're the ones who can verify the business). */
const PAYOUT_ROLES: TMembershipRole[] = ["owner", "business_administrator"];
/** Branch-bound staff sell and count stock; setting the business up isn't theirs to do. */
const SETUP_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

/** The task that opens payout verification. */
const PAYOUTS_TASK_ID = "turn_on_payouts";

const VERIFICATION_COMING_SOON = "Payout verification is coming in the next step.";

/** A brand-new shop's first-week tasks. None can be done yet: the pages behind them come next. */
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
    id: PAYOUTS_TASK_ID,
    title: "Turn on card & MoMo payouts",
    description: "Verify your business to settle Paystack payments to your bank.",
    done: false,
  },
];

/** What a not-yet-built task or quick action is called in its "coming soon" toast. */
const COMING_SOON_FEATURES: Record<string, string> = {
  add_product: "Adding products",
  first_sale: "Selling from the till",
  new_sale: "Selling from the till",
  invite_cashier: "Inviting staff",
  connect_printer: "Printer setup",
  receive_stock: "Receiving stock",
  print_labels: "Printing barcode labels",
};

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
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const profile = useProfileQuery();
  const branches = useBranchesQuery(businessId);

  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const firstName = profile.data?.name.trim().split(/\s+/)[0] || "there";
  const scopeLabel =
    branchId === SCOPE_ALL_VALUE
      ? "All branches"
      : (branches.data?.find((branch) => branch.id === branchId)?.name ?? "This branch");
  const now = new Date();

  const comingSoon = (feature: string) => toast.info(`${feature} is coming soon.`);

  const handleTaskSelect = (taskId: string) => {
    if (taskId === PAYOUTS_TASK_ID) toast.info(VERIFICATION_COMING_SOON);
    else comingSoon(COMING_SOON_FEATURES[taskId] ?? "This step");
  };

  return (
    <DashboardHome
      firstName={firstName}
      greeting={greetingFor(now.getHours())}
      dateLabel={formatDate(now.toISOString())}
      businessName={membership?.name ?? "Your shop"}
      scopeLabel={scopeLabel}
      today={EMPTY_TODAY}
      tasks={SETUP_TASKS}
      showSetup={!!membership && SETUP_ROLES.includes(membership.role)}
      showPayouts={!!membership && PAYOUT_ROLES.includes(membership.role)}
      onTaskSelect={handleTaskSelect}
      onQuickAction={(id: TQuickActionId) => comingSoon(COMING_SOON_FEATURES[id])}
      onStartVerification={() => toast.info(VERIFICATION_COMING_SOON)}
    />
  );
}
