"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Lock } from "lucide-react";

import { Eyebrow } from "@/components/auth";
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
      className={cn("w-full max-w-full min-w-0 rounded-[1.75rem] bg-white p-4 sm:p-7 shadow-[0_1px_2px_rgb(29_30_27/0.04)]", className)}
    >
      <Eyebrow className="text-ember">First week</Eyebrow>
      <div className="mt-1.5 flex items-baseline justify-between gap-3">
        <h2 id="setup-title" className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
          Get set up
        </h2>
        <p className="shrink-0 text-sm font-semibold text-stone">
          {doneCount} of {tasks.length} done
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Setup progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-3 h-2 overflow-hidden rounded-full bg-sand"
      >
        <motion.div
          className="h-full rounded-full bg-ember"
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${Math.max(percent, 2)}%` }}
          transition={{ duration: 0.6, ease: EASINGS.easeOut }}
        />
      </div>

      <ul className="mt-5 flex flex-col gap-2.5">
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
                className="group flex w-full items-center justify-between gap-3.5 rounded-2xl border-[1.5px] border-border/80 bg-sand/20 p-3 sm:p-3.5 transition-all hover:border-ink hover:bg-white hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle?.(task.id);
                  }}
                  title="Mark incomplete"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-mint text-mint-ink shadow-[2px_2px_0_var(--ink)] transition-all hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 cursor-pointer"
                >
                  <Check className="size-4" strokeWidth={3} />
                </button>

                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="text-sm font-bold text-stone line-through decoration-stone/40">
                    {task.title}
                  </span>
                  <span className="text-xs text-stone/70">Completed • Tap to revisit</span>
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
                    className="text-xs font-semibold text-stone hover:text-charcoal"
                  >
                    Undo
                  </Button>
                  <ArrowRight className="size-4 text-stone/60 group-hover:text-charcoal group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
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
                className="flex w-full items-center justify-between gap-3.5 rounded-2xl border-[1.5px] border-dashed border-stone/30 bg-sand/30 p-3 sm:p-3.5 opacity-75 cursor-not-allowed select-none outline-none"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-stone/40 bg-white/70 text-stone">
                  <Lock className="size-3.5" aria-hidden="true" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-stone">{task.title}</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-stone/15 px-1.5 py-0.5 text-[10px] font-bold text-stone">
                      <Lock className="size-2.5" /> Locked
                    </span>
                  </div>
                  <span className="text-xs text-stone/80">
                    {task.lockReason ?? task.description}
                  </span>
                </div>

                <Lock className="size-4 shrink-0 text-stone/50" aria-hidden="true" />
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
                className="group flex w-full items-center justify-between gap-3.5 rounded-2xl border-[1.5px] border-border bg-white p-3 sm:p-3.5 transition-all hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-accent/30"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle?.(task.id);
                  }}
                  title="Click to mark as done"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border bg-sand/40 text-charcoal transition-all hover:border-ink hover:bg-white hover:-translate-x-px hover:-translate-y-px hover:shadow-[2px_2px_0_var(--ink)] active:translate-x-0 active:translate-y-0 cursor-pointer"
                >
                  <Check className="size-4 opacity-0 group-hover:opacity-40 hover:opacity-100 transition-opacity" />
                </button>

                <div className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="text-sm font-bold text-charcoal group-hover:text-ink transition-colors">
                    {task.title}
                  </span>
                  <span className="text-xs text-stone line-clamp-1">{task.description}</span>
                </div>

                <ArrowRight className="size-4 shrink-0 text-stone group-hover:text-charcoal group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
              </div>
            )}
          </li>
        ))}
      </ul>

      {allDone && (
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#e6f7ec] border-[1.5px] border-ink p-4 shadow-[3px_3px_0_var(--ink)]">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0F5132] text-white border-[1.5px] border-[#072415] shadow-[2px_2px_0_#072415]">
              <Check className="size-4" strokeWidth={3} />
            </span>
            <div>
              <p className="text-sm font-bold text-[#10251b]">All tasks complete!</p>
              <p className="text-xs text-[#3f4a45]">Your store is fully set up. Ready to switch to the active sales dashboard?</p>
            </div>
          </div>
          {onCompleteAll && (
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={onCompleteAll}
              className="shrink-0"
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
