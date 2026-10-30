"use client";

import { ArrowLeft, Store } from "lucide-react";

import { AuthCard, AuthHeading, NoticeBanner, PillButton } from "@/components/auth";
import type { ITillClaimPreview } from "@/interface";

export interface TillClaimConfirmProps {
  preview: ITillClaimPreview;
  onConfirm: () => void;
  onBack: () => void;
  pending: boolean;
  error: string | null;
}

/** Step 2 of pairing: the till says where it is about to belong before it uses the code. */
export function TillClaimConfirm({ preview, onConfirm, onBack, pending, error }: TillClaimConfirmProps) {
  const business = preview.business.name ?? "this business";
  const branch = preview.branch.name ?? "its branch";
  return (
    <AuthCard className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        {preview.business.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview.business.logo_url} alt="" className="size-14 rounded-full bg-white object-contain" />
        ) : (
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
            <Store className="size-6" />
          </span>
        )}
        <AuthHeading title={`Pair to ${business} · ${branch}?`} />
      </div>
      <p className="text-[18px] text-(--lp-muted)">
        This browser becomes {preview.till_name ? <strong className="text-(--lp-ink)">{preview.till_name}</strong> : "a till"} for{" "}
        {branch}. It downloads the catalogue, staff and settings so it keeps selling when the internet drops.
      </p>
      {error && (
        <NoticeBanner live title="Couldn't pair this till">
          {error}
        </NoticeBanner>
      )}
      <div className="flex flex-col gap-2">
        <PillButton pending={pending} onClick={onConfirm}>
          Pair this till
        </PillButton>
        <PillButton variant="outline" disabled={pending} onClick={onBack} icon={<ArrowLeft />}>
          Use a different code
        </PillButton>
      </div>
    </AuthCard>
  );
}
