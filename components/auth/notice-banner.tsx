import { TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export interface NoticeBannerProps {
  title?: string;
  children: React.ReactNode;
  /** Announce it to screen readers when it appears (a failed request), not for standing notices. */
  live?: boolean;
  className?: string;
}

/** A soft red notice: a standing warning, or why a request failed. */
export function NoticeBanner({ title, children, live = false, className }: NoticeBannerProps) {
  return (
    <div
      role={live ? "alert" : undefined}
      className={cn(
        "flex items-start gap-3 rounded-[0.75rem] bg-(--lp-danger)/12 px-4 py-3 text-[17px] font-medium text-(--lp-danger)",
        className,
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

/** The failure shape `mapLoginError` / `mapMfaError` return, shown as a banner. */
export function RequestErrorBanner({
  error,
  className,
}: {
  error: { title: string; messages: string[] } | null | undefined;
  className?: string;
}) {
  if (!error) return null;
  return (
    <NoticeBanner live title={error.title} className={className}>
      {error.messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </NoticeBanner>
  );
}
