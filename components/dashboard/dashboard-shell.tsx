"use client";

import {
  ArrowLeftRight,
  Boxes,
  House,
  Menu,
  Package,
  ReceiptText,
  ScanBarcode,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { PillButton } from "@/components/auth";
import { BrandLockup } from "@/components/layout";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { TMembershipRole } from "@/interface";
import { PUBLIC_INFO, ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

import { UserMenu } from "./user-menu";

const ROLE_LABELS: Record<TMembershipRole, string> = {
  owner: "Owner",
  business_administrator: "Business admin",
  manager: "Manager",
  cashier: "Cashier",
  stock_clerk: "Stock clerk",
};

interface NavItem {
  label: string;
  icon: LucideIcon;
  /** Only built pages get one; the rest are announced as coming soon. */
  href?: string;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Overview", items: [{ label: "Home", icon: House, href: ROUTES.DASHBOARD }] },
  {
    label: "Sell",
    items: [
      { label: "Sell (POS)", icon: ScanBarcode },
      { label: "Sales", icon: ReceiptText },
    ],
  },
  {
    label: "Stock",
    items: [
      { label: "Products", icon: Package },
      { label: "Inventory", icon: Boxes },
    ],
  },
  {
    label: "Business",
    items: [
      { label: "Staff", icon: Users },
      { label: "Payouts", icon: Wallet },
      { label: "Settings", icon: Settings },
    ],
  },
];

export interface DashboardShellProps {
  businessName: string;
  /** Shows "Switch business" (to the portal) for someone in more than one business. */
  canSwitchBusiness: boolean;
  /** The branch switcher, or the read-only branch badge. */
  branchControl: React.ReactNode;
  userName: string;
  userContact?: string | null;
  role: TMembershipRole;
  /** The current path, to mark the active nav item. */
  pathname: string;
  onStartSelling: () => void;
  /** A nav item whose page isn't built yet was chosen. */
  onComingSoon: (label: string) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

/** The signed-in app frame: forest sidebar (a sheet on phones), header with business, branch and account. */
export function DashboardShell({
  businessName,
  canSwitchBusiness,
  branchControl,
  userName,
  userContact,
  role,
  pathname,
  onStartSelling,
  onComingSoon,
  onSignOut,
  children,
}: DashboardShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const roleLabel = ROLE_LABELS[role];

  return (
    <div className="min-h-dvh bg-cream font-body text-charcoal lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-dvh lg:p-4 lg:pr-0 xl:p-5 xl:pr-0">
        <SidebarPanel pathname={pathname} onComingSoon={onComingSoon} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-cream/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="pressable inline-flex size-11 items-center justify-center rounded-full bg-white text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.04)] ring-1 ring-charcoal/10 outline-none hover:bg-sand focus-visible:ring-4 focus-visible:ring-ember/30"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent
              side="left"
              showClose={false}
              className="w-[min(19rem,86vw)] gap-0 border-none bg-transparent p-3 shadow-none sm:max-w-none"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SidebarPanel
                pathname={pathname}
                onComingSoon={onComingSoon}
                onNavigate={() => setMenuOpen(false)}
                closeButton={
                  <SheetClose
                    aria-label="Close menu"
                    className="pressable inline-flex size-9 items-center justify-center rounded-full bg-forest-raised text-white outline-none hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </SheetClose>
                }
              />
            </SheetContent>
          </Sheet>

          <BrandLockup size="sm" href={ROUTES.DASHBOARD} />

          <UserMenu compact name={userName} roleLabel={roleLabel} contact={userContact} onSignOut={onSignOut} />
        </div>

        <header className="px-4 pt-1 pb-5 sm:px-6 lg:px-8 lg:pt-7 xl:px-10">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex min-w-0 flex-col">
                <p className="truncate font-display text-lg font-extrabold tracking-tight sm:text-xl">
                  {businessName}
                </p>
                {canSwitchBusiness && (
                  <Link
                    href={ROUTES.PORTAL}
                    className="pressable inline-flex w-fit items-center gap-1.5 rounded-full text-xs font-semibold text-ember outline-none hover:text-ember-hover focus-visible:ring-4 focus-visible:ring-ember/30"
                  >
                    <ArrowLeftRight className="size-3.5" aria-hidden="true" />
                    Switch business
                  </Link>
                )}
              </div>
              <div className="min-w-0">{branchControl}</div>
            </div>

            <div className="flex items-center gap-2">
              <PillButton
                size="md"
                className="sm:w-auto"
                icon={<ShoppingCart aria-hidden="true" />}
                onClick={onStartSelling}
              >
                Start selling
              </PillButton>
              <UserMenu
                className="hidden lg:inline-flex"
                name={userName}
                roleLabel={roleLabel}
                contact={userContact}
                onSignOut={onSignOut}
              />
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 px-4 pb-12 outline-none sm:px-6 lg:px-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarPanel({
  pathname,
  onComingSoon,
  onNavigate,
  closeButton,
}: {
  pathname: string;
  onComingSoon: (label: string) => void;
  onNavigate?: () => void;
  closeButton?: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col rounded-[1.75rem] bg-forest p-5 text-white lg:rounded-[2rem] xl:p-6">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <BrandLockup inverse size="md" href={ROUTES.DASHBOARD} wrapperClassName="self-start" />
        {closeButton}
      </div>

      <nav aria-label="Main" className="no-scrollbar -mx-1 mt-8 flex flex-1 flex-col gap-6 overflow-y-auto px-1">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-1.5">
            <p className="px-3 text-[0.6875rem] font-semibold tracking-wide text-forest-muted uppercase">
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.label}>
                  <NavRow
                    item={item}
                    active={item.href === pathname}
                    onComingSoon={onComingSoon}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-6 shrink-0 rounded-2xl bg-forest-raised p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true" className="size-2 rounded-full bg-mint" />
          Cash &amp; MoMo are live
        </p>
        <p className="mt-1 text-xs leading-relaxed text-forest-muted">
          Card payouts switch on once your business is verified.
        </p>
      </div>
      <p className="mt-4 shrink-0 text-xs text-forest-muted">
        © {new Date().getFullYear()} {PUBLIC_INFO.COMPANY_NAME}
      </p>
    </div>
  );
}

const NAV_ROW_CLASS =
  "pressable flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[0.9375rem] outline-none focus-visible:ring-4 focus-visible:ring-white/30";

function NavRow({
  item,
  active,
  onComingSoon,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onComingSoon: (label: string) => void;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  if (item.href) {
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          NAV_ROW_CLASS,
          active ? "bg-white font-semibold text-charcoal" : "text-white/90 hover:bg-forest-raised",
        )}
      >
        <Icon className={cn("size-[1.125rem] shrink-0", active ? "text-ember" : "text-forest-muted")} aria-hidden="true" />
        {item.label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onComingSoon(item.label)}
      className={cn(NAV_ROW_CLASS, "text-white/75 hover:bg-forest-raised")}
    >
      <Icon className="size-[1.125rem] shrink-0 text-forest-muted" aria-hidden="true" />
      <span className="flex-1">{item.label}</span>
      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-forest-muted">
        Soon
      </span>
    </button>
  );
}
