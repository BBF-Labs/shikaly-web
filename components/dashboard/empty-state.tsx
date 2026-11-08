import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-1 px-6 py-12 text-center", className)}>
      <span
        aria-hidden="true"
        className="mb-3 grid size-14 place-items-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink) [&_svg]:size-6"
      >
        {icon}
      </span>
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="max-w-sm text-[0.9375rem] text-(--lp-muted)">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
