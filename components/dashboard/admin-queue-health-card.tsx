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

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { IAdminQueueHealth } from "@/interface";
import { cn } from "@/lib/utils";

import { chipClass } from "./status-chip";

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
    <div className="flex flex-col gap-6">
      {/* Section Header on top */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-[1rem]",
              isHealthy
                ? "bg-(--lp-mint) text-(--lp-mint-ink)"
                : "bg-(--lp-ember) text-(--lp-ember-ink)"
            )}
          >
            <Activity className="size-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-xl font-semibold tracking-tight text-(--lp-ink) sm:text-2xl">
                Background workers
              </h2>
              {health && (
                <span
                  className={chipClass(isHealthy ? "ok" : "danger")}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isHealthy ? "bg-(--lp-green) animate-pulse" : "bg-(--lp-ember)"
                    )}
                    aria-hidden="true"
                  />
                  {health.status}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-(--lp-muted)">
              Whether the cache, database and job queues are running, and what is stuck.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {health?.checked_at && (
            <span className="text-xs text-(--lp-muted) hidden md:inline-block">
              Checked {new Date(health.checked_at).toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="h-8 gap-1.5 text-xs font-semibold rounded-full"
          >
            <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Redis Cache & Queue Broker */}
          <div className="flex flex-col justify-between rounded-[1rem] border-0 bg-(--lp-surface) p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-(--lp-muted)">
                Cache
              </span>
              <Server className="size-4 text-(--lp-muted)" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      redisOk ? "bg-(--lp-green)" : "bg-(--lp-ember)"
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-heading font-semibold text-(--lp-ink)">
                    {redisOk ? "Connected" : "Offline"}
                  </span>
                </div>
              )}
              {redisOk ? (
                <CheckCircle2 className="size-4 text-(--lp-ink)" aria-hidden="true" />
              ) : (
                <AlertOctagon className="size-4 text-(--lp-ember)" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* PostgreSQL Primary DB */}
          <div className="flex flex-col justify-between rounded-[1rem] border-0 bg-(--lp-surface) p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-(--lp-muted)">
                Database
              </span>
              <Database className="size-4 text-(--lp-muted)" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-20" />
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      dbOk ? "bg-(--lp-green)" : "bg-(--lp-ember)"
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-heading font-semibold text-(--lp-ink)">
                    {dbOk ? "Connected" : "Offline"}
                  </span>
                </div>
              )}
              {dbOk ? (
                <CheckCircle2 className="size-4 text-(--lp-ink)" aria-hidden="true" />
              ) : (
                <AlertOctagon className="size-4 text-(--lp-ember)" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* Default Queue Workload */}
          <div className="flex flex-col justify-between rounded-[1rem] border-0 bg-(--lp-surface) p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-(--lp-muted)">
                Jobs waiting
              </span>
              <Layers className="size-4 text-(--lp-muted)" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-16" />
              ) : (
                <span className="font-heading text-xl font-semibold text-(--lp-ink)">
                  {defaultQueueCount}
                </span>
              )}
              <span className={chipClass("neutral", "text-sm")}>
                Active Queue
              </span>
            </div>
          </div>

          {/* Failed jobs */}
          <div className="flex flex-col justify-between rounded-[1rem] border-0 bg-(--lp-surface) p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-(--lp-muted)">
                Failed jobs
              </span>
              <Zap className="size-4 text-(--lp-muted)" aria-hidden="true" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              {isLoading ? (
                <Skeleton className="h-6 w-12" />
              ) : (
                <span
                  className={cn(
                    "font-heading text-xl font-semibold",
                    failedJobsCount > 0 ? "text-(--lp-ember)" : "text-(--lp-ink)"
                  )}
                >
                  {failedJobsCount}
                </span>
              )}
              <span
                className={chipClass(failedJobsCount === 0 ? "ok" : "danger")}
              >
                {failedJobsCount === 0 ? "Nothing failed" : `${failedJobsCount} failed`}
              </span>
            </div>
          </div>
        </div>
      </div>
  );
}
