"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

import { Eyebrow, NoticeBanner, PillButton } from "@/components/auth";
import type { IReviewNote } from "@/interface";
import { FADE_UP } from "@/lib";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";

export interface VerifyStepCardProps {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  /** A reviewer's notes on this section, shown above the fields. */
  notes?: IReviewNote[];
  /** Moves focus to the heading when the step opens (after the person changed step). */
  focusHeading?: boolean;
  children: React.ReactNode;
  className?: string;
}

/** The white card a wizard step sits in: kicker, heading, review notes, then the step's fields. */
export function VerifyStepCard({
  eyebrow,
  title,
  description,
  notes = [],
  focusHeading,
  children,
  className,
}: VerifyStepCardProps) {
  const reduceMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusHeading) headingRef.current?.focus({ preventScroll: true });
  }, [focusHeading]);

  return (
    <motion.section
      variants={reduceMotion ? undefined : FADE_UP}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      aria-labelledby="step-title"
      className={cn(COMPLIANCE_STYLES.CARD, className)}
    >
      <Eyebrow className="text-ember">{eyebrow}</Eyebrow>
      <h2
        id="step-title"
        ref={headingRef}
        tabIndex={-1}
        className={cn(COMPLIANCE_STYLES.CARD_TITLE, "mt-1.5 outline-none")}
      >
        {title}
      </h2>
      {description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone">{description}</p>}
      {notes.length > 0 && (
        <NoticeBanner title="Our reviewer asked for changes" className="mt-4">
          <ul className="flex flex-col gap-0.5">
            {notes.map((note) => (
              <li key={`${note.field ?? ""}-${note.message}`}>{note.message}</li>
            ))}
          </ul>
        </NoticeBanner>
      )}
      <div className="mt-6">{children}</div>
    </motion.section>
  );
}

export interface StepActionsProps {
  /** Hidden on the first step. */
  onBack?: () => void;
  /** Saves the step and leaves the wizard. */
  onSaveAndExit?: () => void;
  submitLabel?: string;
  backLabel?: string;
  pending?: boolean;
  /** Which action the pending spinner belongs to. */
  pendingAction?: "next" | "exit" | null;
}

/** The footer of a step: back, "Save and finish later", and the primary save-and-continue. */
export function StepActions({
  onBack,
  onSaveAndExit,
  submitLabel = "Save and continue",
  backLabel = "Back",
  pending,
  pendingAction = "next",
}: StepActionsProps) {
  return (
    <div className="mt-7 flex flex-col-reverse gap-3 border-t border-charcoal/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
        {onBack && (
          <PillButton size="md" variant="outline" className="sm:w-auto" onClick={onBack} disabled={pending}>
            {backLabel}
          </PillButton>
        )}
        {onSaveAndExit && (
          <button
            type="button"
            onClick={onSaveAndExit}
            disabled={pending}
            aria-busy={(pending && pendingAction === "exit") || undefined}
            className={cn(COMPLIANCE_STYLES.TEXT_ACTION, "justify-center py-2")}
          >
            {pending && pendingAction === "exit" ? "Saving…" : "Save and finish later"}
          </button>
        )}
      </div>
      <PillButton
        type="submit"
        size="md"
        arrow
        className="sm:w-auto"
        pending={pending && pendingAction === "next"}
        disabled={pending}
      >
        {submitLabel}
      </PillButton>
    </div>
  );
}
