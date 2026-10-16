"use client";

import {
  Activity,
  Building2,
  Layers,
  LifeBuoy,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import React, { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { KpiCard } from "@/components/ui/kpi-card";
import type {
  IAdminQueueHealth,
  IAdminSupportGrant,
  IAdminTenant,
  ICreateSupportGrantRequest,
} from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

import { AdminQueueHealthCard } from "./admin-queue-health-card";
import { AdminSupportGrantsCard } from "./admin-support-grants-card";
import { AdminTenantsCard } from "./admin-tenants-card";

export type TAdminTab = "tenants" | "queues" | "support";

export interface AdminOverviewViewProps {
  tenants: IAdminTenant[];
  isLoadingTenants?: boolean;
  queuesHealth?: IAdminQueueHealth;
  isLoadingQueues?: boolean;
  supportGrants: IAdminSupportGrant[];
  isLoadingGrants?: boolean;
  onSuspendTenant: (tenantId: string, reason: string) => Promise<void>;
  onReactivateTenant: (tenantId: string, reason: string) => Promise<void>;
  onCreateSupportGrant: (data: ICreateSupportGrantRequest) => Promise<void>;
  onRevokeSupportGrant: (grantId: string) => Promise<void>;
  onRefreshAll: () => void;
}

export function AdminOverviewView({
  tenants,
  isLoadingTenants = false,
  queuesHealth,
  isLoadingQueues = false,
  supportGrants,
  isLoadingGrants = false,
  onSuspendTenant,
  onReactivateTenant,
  onCreateSupportGrant,
  onRevokeSupportGrant,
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

  return (
    <div className="space-y-7 pb-10">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold tracking-wider text-stone dark:text-muted-foreground uppercase">
              System & Tenant Operations
            </span>
            <Badge variant="outline" className="gap-1 font-mono text-[10px] text-primary">
              <Sparkles className="size-2.5" aria-hidden="true" />
              Platform Admin
            </Badge>
          </div>
          <h1 className="font-heading text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            Platform Administration
          </h1>
          <p className="text-sm text-stone dark:text-muted-foreground">
            Supervise multi-tenant directory, monitor background worker queues, and manage timed support sessions.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink
            href={ROUTES.ROLES}
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs font-medium"
          >
            <Shield className="size-3.5 text-stone" aria-hidden="true" />
            <span>Roles</span>
          </ButtonLink>

          <ButtonLink
            href={ROUTES.PERMISSIONS}
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs font-medium"
          >
            <ShieldCheck className="size-3.5 text-stone" aria-hidden="true" />
            <span>Permissions</span>
          </ButtonLink>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefreshAll}
            disabled={isLoadingTenants || isLoadingQueues || isLoadingGrants}
            className="h-8 gap-1.5 text-xs font-medium"
          >
            <RefreshCw
              className={cn(
                "size-3.5",
                (isLoadingTenants || isLoadingQueues || isLoadingGrants) && "animate-spin"
              )}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Businesses"
          value={isLoadingTenants ? "…" : tenants.length}
          subtext={`${activeTenantsCount} active · ${suspendedTenantsCount} suspended`}
          icon={Building2}
          variant="forest"
        />

        <KpiCard
          title="System & Queues"
          value={
            isLoadingQueues
              ? "…"
              : isSystemHealthy
                ? "Operational"
                : "Degraded"
          }
          subtext={
            queuesHealth
              ? `Redis: ${queuesHealth.redis_connected ? "Online" : "Down"} · DB: ${queuesHealth.database_connected ? "Online" : "Down"}`
              : "Connecting to telemetry…"
          }
          icon={Activity}
          variant="default"
        />

        <KpiCard
          title="Default Queue Jobs"
          value={isLoadingQueues ? "…" : queuesHealth?.queues?.default ?? 0}
          subtext={`${queuesHealth?.failed_jobs_count ?? 0} failed dead-letter jobs`}
          icon={Layers}
          variant="default"
        />

        <KpiCard
          title="Active Support Grants"
          value={isLoadingGrants ? "…" : activeGrantsCount}
          subtext={`${supportGrants.length} total historical sessions`}
          icon={LifeBuoy}
          variant="default"
        />
      </div>

      {/* Segmented Navigation Buttons */}
      <div className="flex items-center gap-2 border-b border-border/60 pb-3">
        <Button
          variant={activeTab === "tenants" ? "forest" : "outline"}
          size="sm"
          onClick={() => setActiveTab("tenants")}
          className="gap-2 text-xs font-semibold"
        >
          <Building2 className="size-3.5" aria-hidden="true" />
          <span>Tenant Directory</span>
          <Badge
            variant={activeTab === "tenants" ? "secondary" : "outline"}
            className="ml-1 px-1.5 py-0 text-[10px] font-mono"
          >
            {tenants.length}
          </Badge>
        </Button>

        <Button
          variant={activeTab === "queues" ? "forest" : "outline"}
          size="sm"
          onClick={() => setActiveTab("queues")}
          className="gap-2 text-xs font-semibold"
        >
          <Activity className="size-3.5" aria-hidden="true" />
          <span>Queue Pipelines</span>
          {queuesHealth && (
            <span
              className={cn(
                "size-2 rounded-full",
                isSystemHealthy ? "bg-emerald-500" : "bg-destructive animate-pulse"
              )}
              aria-hidden="true"
            />
          )}
        </Button>

        <Button
          variant={activeTab === "support" ? "forest" : "outline"}
          size="sm"
          onClick={() => setActiveTab("support")}
          className="gap-2 text-xs font-semibold"
        >
          <LifeBuoy className="size-3.5" aria-hidden="true" />
          <span>Support Grants</span>
          {activeGrantsCount > 0 && (
            <Badge
              variant={activeTab === "support" ? "secondary" : "success"}
              className="ml-1 px-1.5 py-0 text-[10px] font-mono"
            >
              {activeGrantsCount} live
            </Badge>
          )}
        </Button>
      </div>

      {/* Tab Panels */}
      {activeTab === "tenants" && (
        <AdminTenantsCard
          tenants={tenants}
          isLoading={isLoadingTenants}
          onSuspendTenant={onSuspendTenant}
          onReactivateTenant={onReactivateTenant}
          onCreateSupportGrant={onCreateSupportGrant}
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
