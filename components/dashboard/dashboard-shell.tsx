"use client";

import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  House,
  Menu,
  ReceiptText,
  ScanBarcode,
  Settings,
  ShoppingCart,
  Tag,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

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
  allowedRoles?: TMembershipRole[];
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Overview", items: [{ label: "Home", icon: House, href: ROUTES.DASHBOARD }] },
  {
    label: "Sell",
    items: [
      { label: "Point of Sale", icon: ScanBarcode, href: ROUTES.POS },
      { label: "Sales", icon: ReceiptText, href: ROUTES.SALES },
    ],
  },
  {
    label: "Stock",
    items: [
      {
        label: "Inventory",
        icon: Boxes,
        href: ROUTES.INVENTORY,
        allowedRoles: ["owner", "business_administrator", "manager", "stock_clerk"],
      },
      {
        label: "Barcode Labels",
        icon: Tag,
        href: ROUTES.LABELS,
        allowedRoles: ["owner", "business_administrator", "manager", "stock_clerk"],
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
        label: "Staff & Shifts",
        icon: Users,
        href: ROUTES.STAFF,
        allowedRoles: ["owner", "business_administrator", "manager"],
      },
      {
        label: "Payouts",
        icon: Wallet,
        href: ROUTES.PAYOUTS,
        allowedRoles: ["owner", "business_administrator"],
      },
      {
        label: "Reports",
        icon: BarChart3,
        href: ROUTES.REPORTS,
        allowedRoles: ["owner", "business_administrator", "manager"],
      },
      {
        label: "Settings",
        icon: Settings,
        href: ROUTES.SETTINGS,
        allowedRoles: ["owner", "business_administrator"],
      },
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
  const [previewRole, setPreviewRole] = useState<TMembershipRole | null>(null);
  const effectiveRole = previewRole ?? role;
  const roleLabel = ROLE_LABELS[effectiveRole];

  return (
    <div className="min-h-dvh bg-cream font-body text-charcoal lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-dvh lg:p-4 lg:pr-0 xl:p-5 xl:pr-0">
        <SidebarPanel
          pathname={pathname}
          currentRole={effectiveRole}
          onRoleChange={setPreviewRole}
          onComingSoon={onComingSoon}
        />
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
                currentRole={effectiveRole}
                onRoleChange={setPreviewRole}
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
              <button
                type="button"
                onClick={onStartSelling}
                className="btn btn-accent btn-sm sm:h-10 sm:px-4 sm:text-sm"
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                <span>Start selling</span>
              </button>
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
  currentRole,
  onRoleChange,
  onComingSoon,
  onNavigate,
  closeButton,
}: {
  pathname: string;
  currentRole: TMembershipRole;
  onRoleChange: (role: TMembershipRole) => void;
  onComingSoon: (label: string) => void;
  onNavigate?: () => void;
  closeButton?: React.ReactNode;
}) {
  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.allowedRoles || item.allowedRoles.includes(currentRole),
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex h-full flex-col rounded-[1.75rem] bg-forest p-5 text-white lg:rounded-[2rem] xl:p-6">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <BrandLockup inverse size="md" href={ROUTES.DASHBOARD} wrapperClassName="self-start" />
        {closeButton}
      </div>

      <nav aria-label="Main" className="no-scrollbar -mx-1 mt-8 flex flex-1 flex-col gap-6 overflow-y-auto px-1">
        {visibleGroups.map((group) => (
          <div key={group.label} className="flex flex-col gap-1.5">
            <p className="px-3 text-[0.6875rem] font-semibold tracking-wide text-forest-muted uppercase">
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.label}>
                  <NavRow
                    item={item}
                    active={item.href ? pathname === item.href.split("#")[0] : false}
                    onComingSoon={onComingSoon}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Preview as role switcher (§21.8) */}
      <div className="mt-4 shrink-0 rounded-2xl bg-forest-raised p-3">
        <p className="mb-2 text-[0.625rem] font-bold tracking-wider text-forest-muted uppercase">
          Preview as role
        </p>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-forest/80 p-1">
          {(["owner", "manager", "cashier"] as const).map((r) => {
            const active = currentRole === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => onRoleChange(r)}
                className={cn(
                  "pressable rounded-lg py-1 text-center text-xs font-semibold transition-all capitalize outline-none",
                  active
                    ? "bg-ember text-white shadow-xs font-bold"
                    : "text-forest-muted hover:text-white",
                )}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 shrink-0 rounded-2xl bg-forest-raised p-3.5">
        <p className="flex items-center gap-2 text-xs font-semibold">
          <span aria-hidden="true" className="size-2 rounded-full bg-mint" />
          Cash &amp; MoMo are live
        </p>
        <p className="mt-1 text-[0.6875rem] leading-relaxed text-forest-muted">
          Card payouts switch on once your business is verified.
        </p>
      </div>
      <p className="mt-3 shrink-0 text-[0.6875rem] text-forest-muted">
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
          active
            ? "bg-[#f15a24] font-bold text-white shadow-[3px_3px_0_rgba(0,0,0,0.35)]"
            : "text-[#cfe0d6] hover:bg-white/10",
        )}
      >
        <Icon className={cn("size-[1.125rem] shrink-0", active ? "text-white" : "text-side-muted")} aria-hidden="true" />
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
