"use client";

import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Boxes,
  Calendar,
  CheckSquare,
  ChevronDown,
  Crown,
  FileText,
  House,
  MapPin,
  Palette,
  PanelLeft,
  Plus,
  Printer,
  ReceiptText,
  ScanBarcode,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Users,
  UserCog,
  Wallet,
  X,
  type LucideIcon,
  MessageSquareHeart,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { BrandLockup } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAppearance } from "@/hooks/use-appearance";
import type { IAuthority, INotificationItem, TMembershipRole } from "@/interface";
import {
  can,
  DRAWER_SHIFTS_CAPABILITY,
  isBusinessAdmin,
  PUBLIC_INFO,
  ROUTES,
} from "@/lib";
import { cn, initialsFromName } from "@/lib/utils";

import { NotificationsPopover } from "./notifications-popover";
import { SidebarAccount } from "./sidebar-account";
import { ThemeToggle } from "./theme-toggle";
import { UserAvatar } from "./user-avatar";
import { UserMenu } from "./user-menu";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";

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
  requiredPermission?: string;
  /** Hidden unless the business type has this capability (`reference/business-types`). */
  requiresCapability?: string;
}

const HOME_NAV_ITEM: NavItem = {
  label: "Home",
  icon: House,
  href: ROUTES.DASHBOARD,
};

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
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
        requiredPermission: "inventory.view",
        allowedRoles: [
          "owner",
          "business_administrator",
          "manager",
          "stock_clerk",
        ],
      },
      {
        label: "Stock Locations",
        icon: MapPin,
        href: ROUTES.INVENTORY_LOCATIONS,
        requiredPermission: "inventory.view",
        allowedRoles: [
          "owner",
          "business_administrator",
          "manager",
          "stock_clerk",
        ],
      },
      {
        label: "Stock Transfers",
        icon: ArrowLeftRight,
        href: ROUTES.INVENTORY_TRANSFERS,
        requiredPermission: "inventory.transfer",
        allowedRoles: [
          "owner",
          "business_administrator",
          "manager",
          "stock_clerk",
        ],
      },
      {
        label: "Barcode Labels",
        icon: Tag,
        href: ROUTES.LABELS,
        requiredPermission: "inventory.view",
        allowedRoles: [
          "owner",
          "business_administrator",
          "manager",
          "stock_clerk",
        ],
      },
    ],
  },
  {
    label: "Staff & Roles",
    items: [
      {
        label: "Staff Members",
        icon: Users,
        href: ROUTES.STAFF,
        requiredPermission: "staff.view",
        allowedRoles: ["owner", "business_administrator", "manager"],
      },
      {
        label: "Roles",
        icon: Shield,
        href: ROUTES.ROLES,
        requiredPermission: "roles.view",
        allowedRoles: ["owner", "business_administrator"],
      },
      {
        label: "Permissions",
        icon: ShieldCheck,
        href: ROUTES.PERMISSIONS,
        requiredPermission: "roles.manage",
        allowedRoles: ["owner", "business_administrator"],
      },
      {
        label: "Shifts & Rotation",
        icon: Calendar,
        href: ROUTES.SHIFTS,
        requiredPermission: "pos.shifts.view",
        allowedRoles: ["owner", "business_administrator", "manager"],
        requiresCapability: DRAWER_SHIFTS_CAPABILITY,
      },
      {
        label: "Approvals Inbox",
        icon: CheckSquare,
        href: ROUTES.APPROVALS,
        requiredPermission: "approvals.view",
        allowedRoles: ["owner", "business_administrator", "manager"],
      },
    ],
  },
  {
    label: "Business",
    items: [
      {
        label: "Payouts",
        icon: Wallet,
        href: ROUTES.PAYOUTS,
        requiredPermission: "compliance.manage",
        allowedRoles: ["owner", "business_administrator"],
      },
      {
        label: "Compliance",
        icon: ShieldCheck,
        href: ROUTES.COMPLIANCE,
        requiredPermission: "compliance.view",
        allowedRoles: ["owner", "business_administrator"],
      },
      {
        label: "Reports",
        icon: BarChart3,
        href: ROUTES.REPORTS,
        requiredPermission: "reports.view",
        allowedRoles: ["owner", "business_administrator", "manager"],
      },
      {
        label: "Customer feedback",
        icon: MessageSquareHeart,
        href: ROUTES.FEEDBACK,
        requiredPermission: "reports.view",
        allowedRoles: ["owner", "business_administrator", "manager", "cashier"],
      },
      {
        label: "General Ledger",
        icon: BookOpen,
        href: ROUTES.LEDGER,
        requiredPermission: "ledger.view",
        allowedRoles: ["owner", "business_administrator"],
      },
      {
        label: "Documents & Invoices",
        icon: FileText,
        href: ROUTES.DOCUMENTS,
        requiredPermission: "documents.view",
        allowedRoles: ["owner", "business_administrator", "manager", "cashier"],
      },
      {
        label: "Devices & Printers",
        icon: Printer,
        href: ROUTES.DEVICES,
        requiredPermission: "sync.devices.manage",
        allowedRoles: ["owner", "business_administrator", "manager"],
      },
      {
        label: "Settings",
        icon: Settings,
        href: ROUTES.SETTINGS,
        requiredPermission: "settings.view",
        allowedRoles: ["owner", "business_administrator"],
      },
    ],
  },
  {
    label: "App",
    items: [
      {
        label: "Profile & IAM",
        icon: UserCog,
        href: ROUTES.PROFILE,
      },
      {
        label: "Appearance",
        icon: Palette,
        href: ROUTES.APPEARANCE,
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
  /** The branch & business switcher trigger in the sidebar. */
  sidebarBranchControl?: React.ReactNode;
  userName: string;
  /** What the avatar is drawn from; the same id everywhere keeps the avatar identical. */
  userSeed?: string;
  userContact?: string | null;
  role: TMembershipRole;
  authorities?: IAuthority[];
  /** The current path, to mark the active nav item. */
  pathname: string;
  notifications?: INotificationItem[];
  unreadNotificationsCount?: number;
  onNotificationClick?: (item: INotificationItem) => void;
  onMarkAllNotificationsRead?: () => void;
  onStartSelling: () => void;
  /** A nav item whose page isn't built yet was chosen. */
  onComingSoon: (label: string) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function DashboardShell({
  businessName,
  branchControl,
  sidebarBranchControl,
  userName,
  userSeed,
  userContact,
  role,
  authorities,
  pathname,
  notifications,
  unreadNotificationsCount,
  onNotificationClick,
  onMarkAllNotificationsRead,
  onStartSelling,
  onComingSoon,
  onSignOut,
  children,
}: DashboardShellProps) {
  const { sidebarShell, sidebarCollapsed, setSidebarCollapsed } =
    useAppearance();
  const [menuOpen, setMenuOpen] = useState(false);
  const roleLabel = ROLE_LABELS[role];

  // Global F2 keyboard shortcut to jump straight to POS, matching UI reference "New sale (F2)"
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      if (e.key === "F2") {
        e.preventDefault();
        onStartSelling();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onStartSelling]);

  return (
    <div
      className={cn(
        "min-h-dvh w-full max-w-full overflow-x-clip bg-cream font-body text-charcoal lg:grid transition-all",
        sidebarCollapsed
          ? "lg:grid-cols-[4.5rem_minmax(0,1fr)]"
          : sidebarShell === "full_height"
            ? "lg:grid-cols-[16rem_minmax(0,1fr)]"
            : "lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]",
      )}
    >
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar: full height & straight for edge-to-edge; padded curved card for floating */}
      <aside
        className={cn(
          "hidden lg:sticky lg:top-0 lg:block lg:h-dvh transition-all",
          sidebarShell === "full_height" || sidebarCollapsed
            ? "lg:p-0"
            : "lg:p-4 lg:pr-0 xl:p-5 xl:pr-0",
        )}
      >
        <SidebarPanel
          pathname={pathname}
          currentRole={role}
          authorities={authorities}
          businessName={businessName}
          sidebarBranchControl={sidebarBranchControl}
          userName={userName}
          userSeed={userSeed}
          userContact={userContact}
          roleLabel={roleLabel}
          onStartSelling={onStartSelling}
          onComingSoon={onComingSoon}
          onSignOut={onSignOut}
        />
      </aside>

      <div className="flex min-w-0 w-full max-w-full flex-col overflow-x-clip">
        {/* Topbar: Exact header matching UI + "Start selling" CTA */}
        <header className="topbar sticky top-0 z-20 flex h-16 w-full max-w-full shrink-0 items-center justify-between gap-2 border-b border-[#e6e2db] bg-[#faf7f2]/90 px-3 backdrop-blur-md sm:gap-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            {/* Desktop rail collapse toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label="Toggle compact sidebar"
              className="icon-btn pressable hidden lg:inline-grid size-9 shrink-0 place-items-center rounded-[10px] border border-transparent text-[#3f4a45] transition-colors hover:border-[#e6e2db] hover:bg-[#f1eee8] focus-visible:ring-4 focus-visible:ring-accent/30 cursor-pointer"
              title={sidebarCollapsed ? "Expand sidebar" : "Compact sidebar"}
            >
              <PanelLeft className="size-4.5" aria-hidden="true" />
            </button>

            {/* Sidebar toggle button (railBtn): Mobile sheet trigger */}
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                aria-label="Toggle navigation menu"
                className="icon-btn pressable inline-grid size-9 shrink-0 place-items-center rounded-[10px] border border-transparent text-[#3f4a45] transition-colors hover:border-[#e6e2db] hover:bg-[#f1eee8] focus-visible:ring-4 focus-visible:ring-accent/30 lg:hidden cursor-pointer"
                title="Toggle sidebar"
              >
                <PanelLeft className="size-4.5" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent
                side="left"
                showClose={false}
                className="w-[min(19rem,86vw)] gap-0 border-none bg-transparent p-3 shadow-none sm:max-w-none"
              >
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SidebarPanel
                  pathname={pathname}
                  currentRole={role}
                  authorities={authorities}
                  businessName={businessName}
                  sidebarBranchControl={sidebarBranchControl}
                  userName={userName}
                  userSeed={userSeed}
                  userContact={userContact}
                  roleLabel={roleLabel}
                  onStartSelling={onStartSelling}
                  onComingSoon={onComingSoon}
                  onNavigate={() => setMenuOpen(false)}
                  onSignOut={onSignOut}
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

            {/* Store & Branch Switcher: Positioned on left header where Shikaly logo was */}
            <div className="relative min-w-0 flex-1 max-w-42.5 sm:max-w-xs">
              {branchControl}
            </div>
          </div>

          {/* Right cluster: Online chip, Start selling CTA, Notifications, User avatar */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Online / Offline status indicator chip */}
            <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#d9f2e3] px-2.5 py-1 text-[0.72rem] font-bold text-[#1d7a4c]">
              <span
                className="size-2 rounded-full bg-[#1d7a4c]"
                aria-hidden="true"
              />
              Online
            </span>

            {/* "Start selling" CTA button */}
            <Button
              type="button"
              variant="accent"
              size="sm"
              onClick={onStartSelling}
              className="size-8 p-0 sm:h-8 sm:w-auto sm:px-3 shrink-0"
            >
              <ShoppingCart className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Start selling</span>
            </Button>

            {/* Notification bell popover */}
            <NotificationsPopover
              items={notifications}
              unreadCount={unreadNotificationsCount}
              onNotificationClick={onNotificationClick}
              onMarkAllRead={onMarkAllNotificationsRead}
            />

            {/* Darkmode toggle button from UI reference */}
            <ThemeToggle className="hidden sm:inline-grid" />

            {/* User Menu: Header displays only the compact Dicebear avatar button */}
            <UserMenu
              name={userName}
              seed={userSeed}
              roleLabel={roleLabel}
              contact={userContact}
              onSignOut={onSignOut}
              compact
            />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-full min-w-0 px-3.5 py-5 outline-none sm:px-6 sm:py-6 lg:px-8 xl:px-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarPanel({
  pathname,
  currentRole,
  authorities,
  businessName,
  sidebarBranchControl,
  userName,
  userSeed,
  userContact,
  roleLabel,
  onStartSelling,
  onComingSoon,
  onNavigate,
  onSignOut,
  closeButton,
}: {
  pathname: string;
  currentRole: TMembershipRole;
  authorities?: IAuthority[];
  businessName?: string;
  sidebarBranchControl?: React.ReactNode;
  userName: string;
  userSeed?: string;
  userContact?: string | null;
  roleLabel: string;
  onStartSelling: () => void;
  onComingSoon: (label: string) => void;
  onNavigate?: () => void;
  onSignOut: () => void;
  closeButton?: React.ReactNode;
}) {
  const { sidebarShell, navItemsStyle, sidebarCollapsed } = useAppearance();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    "Sell",
  );

  const { has } = useBusinessCapabilities();
  const isVisible = (item: NavItem) => {
    if (item.requiresCapability && !has(item.requiresCapability)) {
      return false;
    }
    if (authorities && authorities.length > 0) {
      if (can(authorities, "*") || isBusinessAdmin(authorities)) {
        return true;
      }
      if (item.requiredPermission) {
        return can(authorities, item.requiredPermission);
      }
      if (item.allowedRoles) {
        return item.allowedRoles.includes(currentRole);
      }
      return true;
    }
    return !item.allowedRoles || item.allowedRoles.includes(currentRole);
  };

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(isVisible),
  })).filter((group) => group.items.length > 0);

  const flatNavItems: NavItem[] = [
    HOME_NAV_ITEM,
    ...NAV_GROUPS.flatMap((group) => group.items),
  ].filter(isVisible);

  const handleToggleCategory = (label: string) => {
    setExpandedCategory((prev) => (prev === label ? null : label));
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col bg-forest text-white transition-all",
        sidebarShell === "full_height"
          ? "rounded-none border-r border-white/10 p-4"
          : "rounded-[1.75rem] p-5 lg:rounded-[2rem] xl:p-6",
        sidebarCollapsed && "items-center px-2 py-4",
      )}
    >
      {/* Top Header: Business Switcher / Store Avatar */}
      <div
        className={cn(
          "flex shrink-0 items-center justify-between gap-2.5",
          sidebarCollapsed && "justify-center w-full",
        )}
      >
        {sidebarCollapsed ? (
          <span
            className="ctx-av flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-accent font-display text-xs font-black text-white shadow-xs"
            title={businessName || "Active store"}
          >
            {initialsFromName(businessName || "Shikaly")}
          </span>
        ) : (
          (sidebarBranchControl ?? (
            <div className="ctx-btn flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/5 p-2 transition-colors hover:bg-white/10">
              <span className="ctx-av flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-accent font-display text-xs font-black text-white shadow-xs">
                {initialsFromName(businessName || "Shikaly")}
              </span>
              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-bold leading-tight text-white">
                  {businessName || "Shikaly Store"}
                </p>
                <p className="truncate text-[0.6875rem] text-forest-muted">
                  Active store
                </p>
              </div>
            </div>
          ))
        )}
        {closeButton}
      </div>

      {/* New sale CTA button */}
      {sidebarCollapsed ? (
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onStartSelling();
          }}
          className="side-cta pressable mt-3 flex size-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/15 text-accent transition-colors hover:bg-accent/25 focus-visible:ring-4 focus-visible:ring-accent/40 cursor-pointer"
          title="New sale (F2)"
        >
          <Plus className="size-5 shrink-0 text-accent" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onStartSelling();
          }}
          className="side-cta pressable mt-3.5 flex items-center gap-2.5 rounded-xl border border-accent/30 bg-accent/15 px-3 py-2.5 text-left text-sm font-bold text-accent transition-colors hover:bg-accent/25 focus-visible:ring-4 focus-visible:ring-accent/40 cursor-pointer"
          title="New sale (F2)"
        >
          <Plus className="size-4.5 shrink-0 text-accent" aria-hidden="true" />
          <span className="flex-1">New sale</span>
          <kbd className="rounded border border-accent/30 bg-black/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent/90">
            F2
          </kbd>
        </button>
      )}

      {/* Main Navigation */}
      {(() => {
        const isRouteActive = (href?: string) => {
          if (!href) return false;
          const base = href.split("#")[0];
          if (base === ROUTES.DASHBOARD) return pathname === ROUTES.DASHBOARD;
          if (base === ROUTES.INVENTORY) return pathname === ROUTES.INVENTORY;
          return pathname === base || pathname.startsWith(base + "/");
        };

        return sidebarCollapsed ? (
          <nav
            aria-label="Main"
            className="no-scrollbar flex flex-1 flex-col items-center gap-1.5 overflow-y-auto py-3"
          >
            {flatNavItems.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);
              if (item.href) {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                    title={item.label}
                    className={cn(
                      "pressable flex size-10 items-center justify-center rounded-xl transition-all outline-none focus-visible:ring-4 focus-visible:ring-white/30",
                      active
                        ? "bg-accent font-bold text-white shadow-[2px_2px_0_rgba(0,0,0,0.35)]"
                        : "text-[#cfe0d6] hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                    <span className="sr-only">{item.label}</span>
                  </Link>
                );
              }
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onComingSoon(item.label)}
                  title={`${item.label} (Soon)`}
                  className="pressable flex size-10 items-center justify-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white/80 transition-all outline-none"
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">{item.label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          <nav
            aria-label="Main"
            className="no-scrollbar -mx-1 mt-4 flex flex-1 flex-col gap-2 overflow-y-auto px-1"
          >
            {navItemsStyle === "flat" ? (
              /* Flat list: Direct links in single column */
              <div className="flex flex-col gap-1">
                {flatNavItems.map((item) => (
                  <NavRow
                    key={item.label}
                    item={item}
                    active={isRouteActive(item.href)}
                    onComingSoon={onComingSoon}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            ) : (
              /* Grouped Style: Workflow categories with collapsible accordions */
              <>
                {/* Home: Always visible at the top, never collapsible */}
                <div className="pb-0.5">
                  <NavRow
                    item={HOME_NAV_ITEM}
                    active={pathname === ROUTES.DASHBOARD}
                    onComingSoon={onComingSoon}
                    onNavigate={onNavigate}
                  />
                </div>

                {/* Collapsible Categories: Sell (open by default), Stock, Business, App */}
                {visibleGroups.map((group) => {
                  const isExpanded = expandedCategory === group.label;
                  const hasActiveItem = group.items.some((item) =>
                    isRouteActive(item.href),
                  );

                  return (
                    <div key={group.label} className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleCategory(group.label)}
                        aria-expanded={isExpanded}
                        className="pressable flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[0.6875rem] font-bold tracking-wider text-forest-muted uppercase transition-colors hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <span>{group.label}</span>
                          {hasActiveItem && !isExpanded && (
                            <span
                              className="size-1.5 rounded-full bg-accent"
                              aria-label="Contains active page"
                            />
                          )}
                        </span>
                        <ChevronDown
                          className={cn(
                            "size-3.5 text-forest-muted transition-transform duration-200",
                            isExpanded ? "rotate-180 text-white" : "rotate-0",
                          )}
                          aria-hidden="true"
                        />
                      </button>

                      {isExpanded && (
                        <ul className="flex flex-col gap-1 pl-1 pt-0.5 animate-in fade-in-50 slide-in-from-top-1 duration-150">
                          {group.items.map((item) => (
                            <li key={item.label}>
                              <NavRow
                                item={item}
                                active={isRouteActive(item.href)}
                                onComingSoon={onComingSoon}
                                onNavigate={onNavigate}
                              />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </nav>
        );
      })()}

      {/* Bottom cluster */}
      <div
        className={cn(
          "mt-auto shrink-0 pt-3 border-t border-white/10 flex flex-col gap-2",
          sidebarCollapsed && "items-center",
        )}
      >
        {sidebarCollapsed ? (
          <button
            type="button"
            onClick={onSignOut}
            title={`Sign out (${userName})`}
            aria-label={`Sign out (${userName})`}
            className="cursor-pointer rounded-full transition-opacity hover:opacity-80"
          >
            <UserAvatar
              name={userName}
              seed={userSeed}
              size={36}
              className="ring-1 ring-white/20"
            />
          </button>
        ) : (
          <>
            {/* Do more with Enterprise upsell nudge for owners & admins */}
            {["owner", "business_administrator"].includes(currentRole) && (
              <Link
                href={`${ROUTES.SETTINGS}#plans`}
                onClick={onNavigate}
                className="side-link upsell pressable flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#f5c26b] transition-colors hover:bg-[#f5c26b]/10 focus-visible:ring-4 focus-visible:ring-[#f5c26b]/30"
                title="Do more with Enterprise"
              >
                <Crown
                  className="size-4.5 shrink-0 text-[#f5c26b]"
                  aria-hidden="true"
                />
                <span className="flex-1 truncate">Do more with Enterprise</span>
              </Link>
            )}

            <SidebarAccount
              name={userName}
              seed={userSeed}
              roleLabel={roleLabel}
              contact={userContact}
              currentRole={currentRole}
              onSignOut={onSignOut}
              onNavigate={onNavigate}
            />

            <div className="flex items-center gap-1.5 flex-wrap px-1">
              <BrandLockup inverse size="sm" href={ROUTES.DASHBOARD} />
              <span className="text-[0.6875rem] text-forest-muted">
                by {PUBLIC_INFO.COMPANY_NAME}
              </span>
            </div>
          </>
        )}
      </div>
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
            ? "bg-accent font-bold text-white shadow-[3px_3px_0_rgba(0,0,0,0.35)]"
            : "text-[#cfe0d6] hover:bg-white/10",
        )}
      >
        <Icon
          className={cn(
            "size-4.5 shrink-0",
            active ? "text-white" : "text-side-muted",
          )}
          aria-hidden="true"
        />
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
      <Icon
        className="size-4.5 shrink-0 text-forest-muted"
        aria-hidden="true"
      />
      <span className="flex-1">{item.label}</span>
      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-forest-muted">
        Soon
      </span>
    </button>
  );
}
