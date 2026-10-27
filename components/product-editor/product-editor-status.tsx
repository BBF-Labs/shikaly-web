import { PackageSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductEditorSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4" aria-busy="true" aria-label="Loading product">
      <Skeleton className="h-9 w-32 rounded-full" />
      <Skeleton className="h-10 w-72 max-w-full" />
      <Skeleton className="h-80 w-full rounded-[1.25rem]" />
      <Skeleton className="h-48 w-full rounded-[1.25rem]" />
    </div>
  );
}

export interface ProductEditorNoticeProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

export function ProductEditorNotice({ title, description, actionLabel, onAction }: ProductEditorNoticeProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-[1.25rem] bg-card p-8 text-center ring-1 ring-border">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-(--lp-raise,var(--bg-2))">
        <PackageSearch className="size-6" aria-hidden="true" />
      </span>
      <h1 className="font-display text-xl font-bold">{title}</h1>
      <p className="text-sm text-stone dark:text-muted-foreground">{description}</p>
      <Button type="button" variant="outline" onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
}
