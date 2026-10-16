"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronRight } from "lucide-react";

import { Eyebrow } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { EASINGS } from "@/lib";
import { cn } from "@/lib/utils";

/** One step of getting a new shop going. */
export interface ISetupTask {
  id: string;
  title: string;
  description: string;
  done: boolean;
}

export interface SetupChecklistProps {
  tasks: ISetupTask[];
  onSelect: (taskId: string) => void;
  onToggle?: (taskId: string) => void;
  onCompleteAll?: () => void;
  className?: string;
}

/** "Get set up": the first-week tasks with a progress meter. Open tasks are tappable. */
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
              <div className="group flex items-center gap-3.5 rounded-2xl px-3 py-3">
                <button
                  type="button"
                  onClick={() => onToggle?.(task.id)}
                  title="Click to mark incomplete"
                  className="pressable rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ember"
                >
                  <TaskMark done />
                </button>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold text-stone line-through decoration-stone/40">
                    {task.title}
                  </span>
                  <span className="sr-only">Done</span>
                </span>
                <button
                  type="button"
                  onClick={() => onToggle?.(task.id)}
                  className="text-xs font-semibold text-stone opacity-0 group-hover:opacity-100 hover:text-charcoal transition-opacity"
                >
                  Undo
                </button>
              </div>
            ) : (
              <div className="flex w-full items-center gap-3.5 rounded-2xl px-3 py-3 text-left hover:bg-sand transition-colors">
                <button
                  type="button"
                  onClick={() => onToggle?.(task.id)}
                  title="Click to mark as done"
                  className="pressable rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ember"
                >
                  <TaskMark done={false} />
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(task.id)}
                  className="pressable flex min-w-0 flex-1 items-center justify-between gap-2 text-left outline-none"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-semibold text-charcoal">{task.title}</span>
                    <span className="text-xs leading-relaxed text-stone">{task.description}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-stone" aria-hidden="true" />
                </button>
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
