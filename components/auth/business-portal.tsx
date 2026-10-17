"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Building2, LoaderCircle, LogOut, Plus, RotateCw, Store } from "lucide-react";
import Link from "next/link";

import { BrandLockup } from "@/components/layout";
import type { IBusinessMembership } from "@/interface";
import { FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn, humanize, initialsFromName } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { AuthHeading } from "./auth-heading";
import { Eyebrow } from "./eyebrow";
import { IconBadge } from "./icon-badge";
import { NoticeBanner } from "./notice-banner";

const SKELETON_COUNT = 3;

/** Monogram tile colours, picked per business so the grid reads at a glance. */
const MONOGRAM_TONES = [
  "bg-forest text-white",
  "bg-ember text-white",
  "bg-mint text-mint-ink",
  "bg-ember-soft text-ember",
  "bg-forest-muted text-forest",
] as const;

const CARD_SURFACE =
  "rounded-[1.75rem] bg-white shadow-[0_1px_2px_rgb(29_30_27/0.04)]";

/** The same category always gets the same tone; a business without one falls back to its position. */
function monogramTone(category: string | null, index: number) {
  if (!category) return MONOGRAM_TONES[index % MONOGRAM_TONES.length];
  let hash = 0;
  for (const char of category) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return MONOGRAM_TONES[hash % MONOGRAM_TONES.length];
}

function firstName(personName: string | null | undefined) {
  return personName?.trim().split(/\s+/)[0] ?? "";
}

function branchLabel(count: number) {
  return `${count} ${count === 1 ? "branch" : "branches"}`;
}

export interface BusinessPortalProps {
  /** The signed-in person's name; the greeting uses the first word. */
  personName?: string | null;
  businesses: IBusinessMembership[];
  /** The business chosen last time, marked "Last used". */
  activeBusinessId?: string | null;
  onSelect: (business: IBusinessMembership) => void;
  /** The business being opened, which shows a spinner and locks the grid. */
  pendingBusinessId?: string | null;
  /** Where "Add new business" goes; when absent, `onAddBusiness` handles the click. */
  addBusinessHref?: string;
  onAddBusiness?: () => void;
  onSignOut: () => void;
  loading?: boolean;
  /** Why the businesses couldn't be loaded. */
  error?: string | null;
  onRetry?: () => void;
}

/** The multi-business portal: one card per business the person belongs to, plus "Add new business". */
export function BusinessPortal({
  personName,
  businesses,
  activeBusinessId,
  onSelect,
  pendingBusinessId,
  addBusinessHref,
  onAddBusiness,
  onSignOut,
  loading = false,
  error,
  onRetry,
}: BusinessPortalProps) {
  const reduceMotion = useReducedMotion();
  const name = firstName(personName);
  const locked = !!pendingBusinessId;

  const motionProps = reduceMotion
    ? {}
    : { initial: "hidden" as const, animate: "visible" as const, variants: STAGGER_CONTAINER };
  const itemVariants = reduceMotion ? undefined : FADE_UP;

  let body: React.ReactNode;
  if (loading) {
    body = (
      <div
        role="status"
        aria-label="Loading your businesses"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <div key={index} className={cn(CARD_SURFACE, "flex flex-col gap-5 p-5 sm:p-6")}>
            <div className="flex items-center gap-3">
              <span className="size-12 animate-pulse rounded-2xl bg-sand motion-reduce:animate-none" />
              <span className="h-5 w-16 animate-pulse rounded-full bg-sand motion-reduce:animate-none" />
            </div>
            <span className="h-5 w-3/4 animate-pulse rounded-full bg-sand motion-reduce:animate-none" />
            <span className="h-4 w-1/2 animate-pulse rounded-full bg-sand motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className={cn(CARD_SURFACE, "flex flex-col items-center gap-5 px-5 py-9 text-center sm:px-11")}>
        <NoticeBanner live title="We couldn't load your businesses" className="w-full text-left">
          {error}
        </NoticeBanner>
        {onRetry && (
          <Button
            variant="outline"
            size="default"
            className="sm:w-auto"
            icon={<RotateCw aria-hidden="true" />}
            onClick={onRetry}
          >
            Try again
          </Button>
        )}
      </div>
    );
  } else {
    body = (
      <motion.ul
        {...motionProps}
        aria-label="Your businesses"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {businesses.map((business, index) => (
          <motion.li key={business.id} variants={itemVariants} className="flex h-full">
            <BusinessCard
              business={business}
              tone={monogramTone(business.category, index)}
              lastUsed={business.id === activeBusinessId}
              pending={business.id === pendingBusinessId}
              disabled={locked}
              onSelect={onSelect}
            />
          </motion.li>
        ))}
        {(addBusinessHref || onAddBusiness) && (
          <motion.li variants={itemVariants} className="flex h-full">
            <AddBusinessCard href={addBusinessHref} onClick={onAddBusiness} disabled={locked} />
          </motion.li>
        )}
      </motion.ul>
    );
  }

  const empty = !loading && !error && businesses.length === 0;

  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-cream font-body">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-36 -z-10 size-80 rounded-full bg-ember-soft sm:-top-52 sm:-right-40 sm:size-140"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -left-36 -z-10 size-72 rounded-full bg-mint sm:-bottom-36 sm:-left-40 sm:size-104"
      />

      <header className="px-5 pt-6 sm:px-10 sm:pt-8 lg:px-20">
        <BrandLockup size="md" />
      </header>

      <main className="flex flex-col items-center px-4 pt-8 pb-16 sm:px-8 sm:pt-12">
        <div className="flex w-full max-w-5xl flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Eyebrow className="text-ember">
              {name ? `Welcome back, ${name}` : "Welcome back"}
            </Eyebrow>
            <AuthHeading
              title="Choose a business"
              description={
                empty
                  ? "You're not part of a business yet. Add one to get started."
                  : "Pick the business you want to work in. You can switch any time."
              }
            />
          </div>

          {empty && (
            <div className={cn(CARD_SURFACE, "flex flex-col items-center gap-4 px-5 py-9 text-center sm:px-11")}>
              <IconBadge>
                <Building2 />
              </IconBadge>
              <p className="font-display text-xl font-extrabold tracking-tight text-charcoal">
                No businesses yet
              </p>
              <p className="max-w-sm text-sm text-stone sm:text-base">
                When someone adds you to their business, or you create your own, it shows up here.
              </p>
            </div>
          )}

          {body}

          <p className="text-center text-[0.9375rem] text-stone">
            Not you?{" "}
            <Button
              type="button"
              variant="link"
              onClick={onSignOut}
              className="h-auto p-0 inline-flex items-center gap-1 font-semibold text-ember hover:text-ember underline text-[0.9375rem]"
            >
              Sign out
              <LogOut className="size-3.5" aria-hidden="true" />
            </Button>
          </p>
        </div>
      </main>
    </div>
  );
}

function BusinessCard({
  business,
  tone,
  lastUsed,
  pending,
  disabled,
  onSelect,
}: {
  business: IBusinessMembership;
  tone: string;
  lastUsed: boolean;
  pending: boolean;
  disabled: boolean;
  onSelect: (business: IBusinessMembership) => void;
}) {
  const details = [humanize(business.role), branchLabel(business.branch_count)];
  if (business.category) details.push(humanize(business.category));

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => onSelect(business)}
      disabled={disabled}
      aria-busy={pending || undefined}
      className={cn(
        "pressable group flex h-full min-h-56 w-full flex-col items-stretch justify-start gap-5 p-5 text-left outline-none sm:p-6 rounded-[1.75rem] border-stone-200/80 bg-white shadow-none font-normal",
        "hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none",
        "focus-visible:ring-4 focus-visible:ring-ember/30",
        "disabled:cursor-not-allowed",
        disabled && !pending && "opacity-60",
        lastUsed && "ring-2 ring-ember/40",
      )}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold tracking-tight",
            tone,
          )}
        >
          {initialsFromName(business.name) || <Store className="size-5" />}
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          {lastUsed && (
            <span className="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-mint-ink">
              Last used
            </span>
          )}
          {!business.setup_complete && (
            <span className="rounded-full bg-ember-soft px-2.5 py-1 text-xs font-semibold text-ember">
              Finish setup
            </span>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="truncate font-display text-xl font-extrabold tracking-tight text-charcoal">
          {business.name}
        </span>
        {business.business_code && (
          <span className="w-fit rounded-md bg-sand px-2.5 py-0.5 font-sans text-xs font-bold tracking-wider text-stone">
            {business.business_code}
          </span>
        )}
      </div>

      <div className="mt-auto flex w-full items-end justify-between gap-3">
        <span className="text-sm text-stone">{details.join(" · ")}</span>
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sand text-charcoal transition-colors group-hover:bg-ember group-hover:text-white"
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          )}
        </span>
      </div>
    </Button>
  );
}

function AddBusinessCard({
  href,
  onClick,
  disabled,
}: {
  href?: string;
  onClick?: () => void;
  disabled: boolean;
}) {
  const className = cn(
    "pressable group flex h-full min-h-56 w-full flex-col items-center justify-center gap-3 rounded-[1.75rem] border-2 border-dashed border-ember/40 bg-white/50 p-5 sm:p-6 text-center outline-none",
    "hover:border-ember hover:bg-white focus-visible:ring-4 focus-visible:ring-ember/30",
    "disabled:cursor-not-allowed disabled:opacity-60",
  );
  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-ember-soft text-ember transition-colors group-hover:bg-ember group-hover:text-white"
      >
        <Plus className="size-5" />
      </span>
      <span className="font-display text-lg font-extrabold tracking-tight text-charcoal">
        Add new business
      </span>
      <span className="text-sm font-normal text-stone">Run another store from the same account.</span>
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <Button type="button" variant="ghost" onClick={onClick} disabled={disabled} className={className}>
      {content}
    </Button>
  );
}
