"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronRight, Lock } from "lucide-react";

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
      className={cn("rounded-[1.75rem] bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-7", className)}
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

      <ul className="mt-5 flex flex-col gap-1.5">
        {tasks.map((task) => (
          <li key={task.id}>
            {task.done ? (
              <div className="group flex items-center gap-3.5 rounded-2xl px-3 py-3 hover:bg-sand/60 transition-colors">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onToggle?.(task.id)}
                  title="Click to mark incomplete"
                  className="size-7 p-0 rounded-full border-0 shadow-none hover:bg-transparent hover:shadow-none hover:translate-x-0 hover:translate-y-0"
                >
                  <TaskMark done />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onSelect(task.id)}
                  className="h-auto p-0 flex min-w-0 flex-1 items-center justify-between gap-2 text-left border-0 shadow-none hover:bg-transparent hover:shadow-none hover:translate-x-0 hover:translate-y-0 cursor-pointer"
                  title={`Revisit ${task.title}`}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold text-stone line-through decoration-stone/40">
                      {task.title}
                    </span>
                    <span className="text-xs text-stone/60">Completed • Tap to revisit</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-stone/40 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onToggle?.(task.id)}
                  className="text-xs font-semibold text-stone opacity-0 group-hover:opacity-100 hover:text-charcoal transition-opacity"
                >
                  Undo
                </Button>
              </div>
            ) : task.locked ? (
              <Button
                type="button"
                variant="ghost"
                disabled
                onClick={() => onSelect(task.id)}
                className="h-auto w-full p-0 flex items-center gap-3.5 rounded-2xl px-3 py-3 text-left bg-sand/30 border border-dashed border-stone/20 cursor-not-allowed select-none transition-all shadow-none hover:shadow-none hover:translate-x-0 hover:translate-y-0 opacity-80"
              >
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-stone/30 bg-white/60 text-stone"
                  title={task.lockReason ?? "Task locked by prerequisite"}
                >
                  <Lock className="size-3 text-stone" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col text-left">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-medium text-stone">{task.title}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-stone/10 px-2 py-0.5 text-[10px] font-semibold text-stone">
                      <Lock className="size-2.5" /> Locked
                    </span>
                  </span>
                  <span className="text-xs text-stone/80 font-normal">
                    {task.lockReason ?? task.description}
                  </span>
                </span>
                <Lock className="size-4 shrink-0 text-stone/40" aria-hidden="true" />
              </Button>
            ) : (
              <div className="flex w-full items-center gap-3.5 rounded-2xl px-3 py-3 text-left hover:bg-sand transition-colors">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onToggle?.(task.id)}
                  title="Click to mark as done"
                  className="size-7 p-0 rounded-full border-0 shadow-none hover:bg-transparent hover:shadow-none hover:translate-x-0 hover:translate-y-0"
                >
                  <TaskMark done={false} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onSelect(task.id)}
                  className="h-auto p-0 flex min-w-0 flex-1 items-center justify-between gap-2 text-left border-0 shadow-none hover:bg-transparent hover:shadow-none hover:translate-x-0 hover:translate-y-0 cursor-pointer"
                >
                  <span className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="text-sm font-semibold text-charcoal">{task.title}</span>
                    <span className="text-xs leading-relaxed text-stone font-normal">{task.description}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-stone" aria-hidden="true" />
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {allDone && (
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#e6f7ec] border border-[#a3e6ba] p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1d7a4c] text-white">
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
              variant="accent"
              size="sm"
              onClick={onCompleteAll}
              className="shrink-0"
            >
              Go to sales dashboard →
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

function TaskMark({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full transition-all",
        done
          ? "bg-mint text-mint-ink shadow-xs"
          : "border-2 border-dashed border-charcoal/20 hover:border-ember hover:bg-ember/5",
      )}
    >
      {done && <Check className="size-3.5" strokeWidth={3} />}
    </span>
  );
}
