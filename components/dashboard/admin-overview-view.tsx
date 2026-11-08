"use client";

import { RefreshCw } from "lucide-react";
import React, { useMemo, useState } from "react";

import { StatTile } from "@/components/charts";
import { Button } from "@/components/ui/button";
import type {
  IAdminCreatePlanRequest,
  IAdminQueueHealth,
  IAdminSupportGrant,
  IAdminTenant,
  ITenantPlatformFee,
  IAdminUpdatePlanRequest,
  IAdminUpsertPriceRequest,
  ICreateSupportGrantRequest,
  ICurrency,
  ISubscriptionPlan,
} from "@/interface";
import { cn } from "@/lib/utils";

import { PillTabs } from "./pill-tabs";
import { AdminPlansCard } from "./admin-plans-card";
import { AdminQueueHealthCard } from "./admin-queue-health-card";
import { AdminSupportGrantsCard } from "./admin-support-grants-card";
import { AdminTenantsCard } from "./admin-tenants-card";

export type TAdminTab = "tenants" | "plans" | "queues" | "support";

export interface AdminOverviewViewProps {
  currencies: ICurrency[];
  tenants: IAdminTenant[];
  isLoadingTenants?: boolean;
  queuesHealth?: IAdminQueueHealth;
  isLoadingQueues?: boolean;
  supportGrants: IAdminSupportGrant[];
  isLoadingGrants?: boolean;
  plans: ISubscriptionPlan[];
  isLoadingPlans?: boolean;
  onSuspendTenant: (tenantId: string, reason: string) => Promise<void>;
  onReactivateTenant: (tenantId: string, reason: string) => Promise<void>;
  onCreateSupportGrant: (data: ICreateSupportGrantRequest) => Promise<void>;
  feeTenantId: string | null;
  onFeeTenantChange: (tenantId: string | null) => void;
  platformFee?: ITenantPlatformFee;
  isLoadingPlatformFee?: boolean;
  onSavePlatformFee: (tenantId: string, basisPoints: number | null) => Promise<void>;
  onRevokeSupportGrant: (grantId: string) => Promise<void>;
  onCreatePlan: (data: IAdminCreatePlanRequest) => Promise<void>;
  onUpdatePlan: (planId: string, data: IAdminUpdatePlanRequest) => Promise<void>;
  onDeletePlan: (planId: string) => Promise<void>;
  onUpsertPrice: (planId: string, data: IAdminUpsertPriceRequest) => Promise<void>;
  onDeletePrice: (planId: string, priceId: string) => Promise<void>;
  onRefreshAll: () => void;
}

export function AdminOverviewView({
  currencies,
  tenants,
  isLoadingTenants = false,
  queuesHealth,
  isLoadingQueues = false,
  supportGrants,
  isLoadingGrants = false,
  plans = [],
  isLoadingPlans = false,
  onSuspendTenant,
  onReactivateTenant,
  onCreateSupportGrant,
  feeTenantId,
  onFeeTenantChange,
  platformFee,
  isLoadingPlatformFee = false,
  onSavePlatformFee,
  onRevokeSupportGrant,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
  onUpsertPrice,
  onDeletePrice,
  onRefreshAll,
}: AdminOverviewViewProps) {
  const [activeTab, setActiveTab] = useState<TAdminTab>("tenants");

  const activeTenantsCount = useMemo(
    () => tenants.filter((t) => t.status.toLowerCase() === "active").length,
    [tenants]
  );

  const suspendedTenantsCount = useMemo(
    () => tenants.filter((t) => t.status.toLowerCase() === "suspended").length,
    [tenants]
  );

  const activeGrantsCount = useMemo(() => {
    const now = new Date();
    return supportGrants.filter(
      (g) => !g.is_revoked && !g.revoked_at && new Date(g.expires_at) > now
    ).length;
  }, [supportGrants]);

  const isSystemHealthy = queuesHealth?.status === "healthy";

  const busy = isLoadingTenants || isLoadingQueues || isLoadingGrants;

  return (
    <div className="flex flex-col gap-4 pb-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.035em]">Platform administration</h1>
          <p className="max-w-2xl text-[0.9375rem] text-(--lp-muted)">Every business on Shikaly, the plans they pay for, the health of the background workers and timed support access.</p>
        </div>
        <Button variant="outline" size="sm" onClick={onRefreshAll} disabled={busy} className="h-10 gap-2 self-start rounded-full px-4 lg:self-auto">
          <RefreshCw className={cn("size-4", busy && "animate-spin")} aria-hidden="true" />
          Refresh
        </Button>
      </header>

      <section aria-label="Platform at a glance" className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile tone="ember" title="Businesses" value={isLoadingTenants ? "…" : tenants.length} note={`${activeTenantsCount} active, ${suspendedTenantsCount} suspended`} className="min-h-32" />
        <StatTile
          tone={isSystemHealthy || !queuesHealth ? "green" : "sand"}
          title="System"
          value={isLoadingQueues ? "…" : isSystemHealthy ? "Running well" : "Needs a look"}
          note={queuesHealth ? `Cache ${queuesHealth.redis_connected ? "up" : "down"}, database ${queuesHealth.database_connected ? "up" : "down"}` : "Checking…"}
          className="min-h-32"
        />
        <StatTile tone="mint" title="Jobs waiting" value={isLoadingQueues ? "…" : (queuesHealth?.queues?.default ?? 0)} note={`${queuesHealth?.failed_jobs_count ?? 0} failed`} className="min-h-32" />
        <StatTile tone="sand" title="Support access" value={isLoadingGrants ? "…" : activeGrantsCount} note={`${activeGrantsCount === 1 ? "session" : "sessions"} open now, ${supportGrants.length} in total`} className="min-h-32" />
      </section>

      <PillTabs<TAdminTab>
        label="Admin sections"
        value={activeTab}
        onChange={setActiveTab}
        className="max-w-full self-start overflow-x-auto"
        options={[
          { value: "tenants", label: `Businesses · ${tenants.length}` },
          { value: "plans", label: `Plans and pricing · ${plans.length}` },
          { value: "queues", label: "Queues" },
          { value: "support", label: activeGrantsCount > 0 ? `Support access · ${activeGrantsCount} live` : "Support access" },
        ]}
      />

      {/* Tab Panels */}
      {activeTab === "tenants" && (
        <AdminTenantsCard
          tenants={tenants}
          isLoading={isLoadingTenants}
          onSuspendTenant={onSuspendTenant}
          onReactivateTenant={onReactivateTenant}
          onCreateSupportGrant={onCreateSupportGrant}
          feeTenantId={feeTenantId}
          onFeeTenantChange={onFeeTenantChange}
          platformFee={platformFee}
          isLoadingPlatformFee={isLoadingPlatformFee}
          onSavePlatformFee={onSavePlatformFee}
        />
      )}

      {activeTab === "plans" && (
        <AdminPlansCard
          plans={plans}
          currencies={currencies}
          isLoading={isLoadingPlans}
          onCreatePlan={onCreatePlan}
          onUpdatePlan={onUpdatePlan}
          onDeletePlan={onDeletePlan}
          onUpsertPrice={onUpsertPrice}
          onDeletePrice={onDeletePrice}
        />
      )}

      {activeTab === "queues" && (
        <AdminQueueHealthCard
          health={queuesHealth}
          isLoading={isLoadingQueues}
          onRefresh={onRefreshAll}
        />
      )}

      {activeTab === "support" && (
        <AdminSupportGrantsCard
          grants={supportGrants}
          isLoading={isLoadingGrants}
          onRevokeGrant={onRevokeSupportGrant}
          onCreateGrant={onCreateSupportGrant}
        />
      )}
    </div>
  );
}
