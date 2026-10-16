"use client";

import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Database,
  Layers,
  RefreshCw,
  Server,
  Zap,
} from "lucide-react";
import React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { IAdminQueueHealth } from "@/interface";
import { cn } from "@/lib/utils";

export interface AdminQueueHealthCardProps {
  health?: IAdminQueueHealth;
  isLoading?: boolean;
  onRefresh: () => void;
}

export function AdminQueueHealthCard({
  health,
  isLoading = false,
  onRefresh,
}: AdminQueueHealthCardProps) {
  const isHealthy = health?.status === "healthy";
  const redisOk = health?.redis_connected ?? false;
  const dbOk = health?.database_connected ?? false;
  const failedJobsCount = health?.failed_jobs_count ?? 0;
  const defaultQueueCount = health?.queues?.default ?? 0;

  return (
    <Card className="border border-stone/20 bg-card shadow-xs dark:border-border">
      <CardHeader className="flex flex-col gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              isHealthy
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                : "bg-destructive/10 text-destructive dark:bg-destructive/20"
            )}
          >
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="font-heading text-lg font-bold text-foreground">
                Queue & Worker Health
              </CardTitle>
              {health && (
                <Badge
                  variant={isHealthy ? "success" : "destructive"}
                  className="gap-1 font-mono text-[11px] uppercase tracking-wider"
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isHealthy ? "bg-emerald-500 animate-pulse" : "bg-destructive animate-ping"
                    )}
                    aria-hidden="true"
                  />
                  {health.status}
                </Badge>
              )}
            </div>
            <CardDescription className="text-sm text-stone dark:text-muted-foreground">
              Monitor asynchronous job queues, background sync workers, and infrastructure heartbeat.
            </CardDescription>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {health?.checked_at && (
            <span className="font-mono text-xs text-stone dark:text-muted-foreground hidden md:inline-block">
              Checked {new Date(health.checked_at).toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="h-8 gap-1.5 text-xs font-medium"
          >
            <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Redis Cache & Queue Broker */}
          <div className="flex flex-col justify-between rounded-xl border border-stone/20 bg-stone-50/50 p-4 dark:border-border dark:bg-muted/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Redis Broker
              </span>
              <Server className="size-4 text-stone" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      redisOk ? "bg-emerald-500" : "bg-destructive"
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-heading font-bold text-foreground">
                    {redisOk ? "Connected" : "Offline"}
                  </span>
                </div>
              )}
              {redisOk ? (
                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertOctagon className="size-4 text-destructive" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* PostgreSQL Primary DB */}
          <div className="flex flex-col justify-between rounded-xl border border-stone/20 bg-stone-50/50 p-4 dark:border-border dark:bg-muted/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Database Engine
              </span>
              <Database className="size-4 text-stone" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      dbOk ? "bg-emerald-500" : "bg-destructive"
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-heading font-bold text-foreground">
                    {dbOk ? "Connected" : "Offline"}
                  </span>
                </div>
              )}
              {dbOk ? (
                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertOctagon className="size-4 text-destructive" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* Default Queue Workload */}
          <div className="flex flex-col justify-between rounded-xl border border-stone/20 bg-stone-50/50 p-4 dark:border-border dark:bg-muted/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Default Queue Jobs
              </span>
              <Layers className="size-4 text-stone" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-16" />
              ) : (
                <span className="font-heading text-xl font-bold font-mono text-foreground">
                  {defaultQueueCount}
                </span>
              )}
              <Badge variant="outline" className="text-[11px] font-mono">
                Active Queue
              </Badge>
            </div>
          </div>

          {/* Failed Dead-Letter Jobs */}
          <div className="flex flex-col justify-between rounded-xl border border-stone/20 bg-stone-50/50 p-4 dark:border-border dark:bg-muted/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone dark:text-muted-foreground">
                Failed Dead-Letter Jobs
              </span>
              <Zap className="size-4 text-stone" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-12" />
              ) : (
                <span
                  className={cn(
                    "font-heading text-xl font-bold font-mono",
                    failedJobsCount > 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"
                  )}
                >
                  {failedJobsCount}
                </span>
              )}
              <Badge
                variant={failedJobsCount === 0 ? "success" : "destructive"}
                className="text-[11px] font-mono"
              >
                {failedJobsCount === 0 ? "0 Failures" : `${failedJobsCount} Attention`}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
