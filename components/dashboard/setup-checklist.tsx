"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EASINGS } from "@/lib";
import { cn } from "@/lib/utils";

export interface ISetupTask {
  id: string;
  title: string;
  description: string;
  done: boolean;
  href?: string;
  dependsOn?: string;
  locked?: boolean;
  lockReason?: string;
}

export interface SetupChecklistProps {
  tasks: ISetupTask[];
  onSelect: (taskId: string) => void;
  onToggle?: (taskId: string) => void;
  onCompleteAll?: () => void;
  className?: string;
}

export function SetupChecklist({
  tasks,
  onSelect,
  onToggle,
  onCompleteAll,
  className,
}: SetupChecklistProps) {
  const reduceMotion = useReducedMotion();
  const doneCount = tasks.filter((task) => task.done).length;
  const allDone = tasks.length > 0 && doneCount === tasks.length;
  const percent = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  return (
    <section
      aria-labelledby="setup-title"
      className={cn("w-full max-w-full min-w-0 rounded-[1.25rem] bg-(--lp-surface) p-5 sm:p-6", className)}
    >
      <div className="mt-1.5 flex items-baseline justify-between gap-3">
        <h2 id="setup-title" className="text-xl font-semibold tracking-tight sm:text-2xl">
          Get set up
        </h2>
        <p className="shrink-0 text-base font-medium text-(--lp-muted)">
          {doneCount} of {tasks.length} done
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Setup progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-4 h-3 overflow-hidden rounded-full bg-(--lp-raise)"
      >
        <motion.div
          className="h-full rounded-full bg-(--lp-ember)"
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${Math.max(percent, 2)}%` }}
          transition={{ duration: 0.6, ease: EASINGS.easeOut }}
        />
      </div>

      <ul className="mt-6 flex flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.id}>
            {task.done ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelect(task.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(task.id);
                  }
                }}
                className="group flex w-full items-center justify-between gap-3.5 rounded-[1rem] bg-(--lp-bg) p-4 transition-colors hover:bg-(--lp-raise) cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle?.(task.id);
                  }}
                  title="Mark incomplete"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--lp-green) text-(--lp-green-ink) cursor-pointer"
                >
                  <Check className="size-4" strokeWidth={3} />
                </button>

                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="text-base font-semibold text-(--lp-muted) line-through">
                    {task.title}
                  </span>
                  <span className="text-base text-(--lp-muted)">Completed • Tap to revisit</span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle?.(task.id);
                    }}
                    className="text-base font-medium text-(--lp-muted) hover:text-(--lp-ink)"
                  >
                    Undo
                  </Button>
                  <ArrowRight className="size-5 text-(--lp-muted)" aria-hidden="true" />
                </div>
              </div>
            ) : task.locked ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelect(task.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(task.id);
                  }
                }}
                className="flex w-full items-center justify-between gap-3.5 rounded-[1rem] bg-(--lp-bg) p-4 opacity-60 cursor-not-allowed select-none outline-none"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--lp-raise) text-(--lp-muted)">
                  <Lock className="size-3.5" aria-hidden="true" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold">{task.title}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-(--lp-raise) px-2.5 py-0.5 text-sm font-medium">
                      <Lock className="size-2.5" /> Locked
                    </span>
                  </div>
                  <span className="text-base text-(--lp-muted)">
                    {task.lockReason ?? task.description}
                  </span>
                </div>

                <Lock className="size-4 shrink-0 text-(--lp-muted)" aria-hidden="true" />
              </div>
            ) : (
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelect(task.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(task.id);
                  }
                }}
                className="group flex w-full items-center justify-between gap-3.5 rounded-[1rem] bg-(--lp-bg) p-4 transition-colors hover:bg-(--lp-raise) cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle?.(task.id);
                  }}
                  title="Click to mark as done"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--lp-raise) text-(--lp-ink) cursor-pointer"
                >
                  <Check className="size-4 opacity-0 group-hover:opacity-40 hover:opacity-100 transition-opacity" />
                </button>

                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="text-base font-semibold">
                    {task.title}
                  </span>
                  <span className="text-base text-(--lp-muted) line-clamp-1">{task.description}</span>
                </div>

                <ArrowRight className="size-5 shrink-0 text-(--lp-muted)" aria-hidden="true" />
              </div>
            )}
          </li>
        ))}
      </ul>

      {allDone && (
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[1rem] bg-(--lp-mint) p-5 text-(--lp-mint-ink)">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-ink) text-(--lp-bg)">
              <Check className="size-4" strokeWidth={3} />
            </span>
            <div>
              <p className="text-lg font-semibold">All tasks complete!</p>
              <p className="text-base">Your store is fully set up. Ready to switch to the active sales dashboard?</p>
            </div>
          </div>
          {onCompleteAll && (
            <Button
              type="button"
              variant="dark"
              className="h-11 shrink-0 px-5 text-base"
              onClick={onCompleteAll}
              arrow
            >
              Go to sales dashboard
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
