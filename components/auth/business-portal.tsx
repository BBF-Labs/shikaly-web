"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Building2, LoaderCircle, LogOut, Plus, RotateCw, Store } from "lucide-react";
import Link from "next/link";

import type { IBusinessMembership } from "@/interface";
import { cn, humanize, initialsFromName } from "@/lib/utils";

import { AuthCard, AuthCenteredLayout } from "./auth-centered-layout";
import { AuthHeading } from "./auth-heading";
import { NoticeBanner } from "./notice-banner";
import { PillButton } from "./pill-button";

const SKELETON_COUNT = 3;
const EASE = [0.23, 1, 0.32, 1] as const;

const MONOGRAM_TONES = [
  "bg-(--lp-ember) text-(--lp-ember-ink)",
  "bg-(--lp-green) text-(--lp-green-ink)",
  "bg-(--lp-mint) text-(--lp-mint-ink)",
] as const;

const PILL = "rounded-full bg-(--lp-raise) px-3 py-1 text-[16px] text-(--lp-ink)";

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
  personName?: string | null;
  businesses: IBusinessMembership[];
  activeBusinessId?: string | null;
  onSelect: (business: IBusinessMembership) => void;
  pendingBusinessId?: string | null;
  addBusinessHref?: string;
  onAddBusiness?: () => void;
  onSignOut: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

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

  const itemMotion = (index: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.24, ease: EASE, delay: index * 0.04 },
        };

  let body: React.ReactNode;
  if (loading) {
    body = (
      <div role="status" aria-label="Loading your businesses" className="flex flex-col gap-3">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 rounded-[1.25rem] bg-(--lp-surface) p-5"
          >
            <span className="size-14 animate-pulse rounded-full bg-(--lp-raise) motion-reduce:animate-none" />
            <div className="flex flex-1 flex-col gap-2">
              <span className="h-5 w-3/5 animate-pulse rounded-full bg-(--lp-raise) motion-reduce:animate-none" />
              <span className="h-4 w-2/5 animate-pulse rounded-full bg-(--lp-raise) motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <AuthCard className="flex flex-col items-center gap-5 text-center">
        <NoticeBanner live title="We couldn't load your businesses" className="w-full text-left">
          {error}
        </NoticeBanner>
        {onRetry && (
          <PillButton variant="outline" size="md" className="sm:w-auto" icon={<RotateCw />} onClick={onRetry}>
            Try again
          </PillButton>
        )}
      </AuthCard>
    );
  } else {
    body = (
      <ul aria-label="Your businesses" className="flex flex-col gap-3">
        {businesses.map((business, index) => (
          <motion.li key={business.id} {...itemMotion(index)}>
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
          <motion.li {...itemMotion(businesses.length)}>
            <AddBusinessCard href={addBusinessHref} onClick={onAddBusiness} disabled={locked} />
          </motion.li>
        )}
      </ul>
    );
  }

  const empty = !loading && !error && businesses.length === 0;

  return (
    <AuthCenteredLayout>
      <AuthHeading
        align="center"
        title="Choose a business"
        description={
          empty
            ? "You're not part of a business yet. Add one to get started."
            : `${name ? `Welcome back, ${name}. ` : ""}Pick the business you want to work in. You can switch any time.`
        }
        descriptionClassName="max-w-md"
      />

      {empty && (
        <AuthCard className="flex flex-col items-center gap-3 text-center">
          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)"
          >
            <Building2 className="size-6" />
          </span>
          <p className="text-[20px] font-semibold tracking-tight">No businesses yet</p>
          <p className="max-w-sm text-[17px] text-(--lp-muted)">
            When someone adds you to their business, or you create your own, it shows up here.
          </p>
        </AuthCard>
      )}

      {body}

      <p className="text-center text-[17px] text-(--lp-muted)">
        Not you?{" "}
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-(--lp-ink) underline decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-(--lp-ink)"
        >
          Sign out
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </p>
    </AuthCenteredLayout>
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
  return (
    <button
      type="button"
      onClick={() => onSelect(business)}
      disabled={disabled}
      aria-busy={pending || undefined}
      className={cn(
        "group flex w-full items-center gap-4 rounded-[1.25rem] bg-(--lp-surface) p-5 text-left outline-none",
        "transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
        "focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:cursor-not-allowed",
        disabled && !pending && "opacity-60",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-14 shrink-0 items-center justify-center rounded-full text-[20px] font-semibold tracking-tight",
          tone,
        )}
      >
        {initialsFromName(business.name) || <Store className="size-6" />}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="truncate text-[20px] font-semibold tracking-tight text-(--lp-ink)">
          {business.name}
        </span>
        <span className="flex flex-wrap gap-1.5">
          <span className={PILL}>{humanize(business.role)}</span>
          <span className={PILL}>{branchLabel(business.branch_count)}</span>
          {lastUsed && (
            <span className="rounded-full bg-(--lp-mint) px-3 py-1 text-[16px] font-medium text-(--lp-mint-ink)">
              Last used
            </span>
          )}
          {!business.setup_complete && (
            <span className="rounded-full bg-(--lp-ember) px-3 py-1 text-[16px] font-medium text-(--lp-ember-ink)">
              Finish setup
            </span>
          )}
        </span>
      </span>

      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-(--lp-raise) text-(--lp-ink)"
      >
        {pending ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <ArrowUpRight className="size-5 transition-transform duration-200 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover:rotate-45" />
        )}
      </span>
    </button>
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
    "group flex w-full items-center gap-4 rounded-[1.25rem] bg-(--lp-raise) p-5 text-left outline-none",
    "transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
    "focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:cursor-not-allowed disabled:opacity-60",
  );
  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-(--lp-surface) text-(--lp-ink)"
      >
        <Plus className="size-6 transition-transform duration-200 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover:rotate-90" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[20px] font-semibold tracking-tight text-(--lp-ink)">Add new business</span>
        <span className="text-[17px] text-(--lp-muted)">Run another store from the same account.</span>
      </span>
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
    <button type="button" onClick={onClick} disabled={disabled} className={className}>
      {content}
    </button>
  );
}
