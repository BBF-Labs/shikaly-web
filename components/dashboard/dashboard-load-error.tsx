import { CloudOff } from "lucide-react";

import { AuthCard, AuthCenteredLayout, IconBadge } from "@/components/auth";
import { Button } from "@/components/ui/button";

export interface DashboardLoadErrorProps {
  message: string;
  onRetry: () => void;
  onSignOut: () => void;
  retrying?: boolean;
}

/** When the person's businesses can't be loaded, so there's no shop to show yet. */
export function DashboardLoadError({ message, onRetry, onSignOut, retrying }: DashboardLoadErrorProps) {
  return (
    <AuthCenteredLayout>
      <AuthCard className="flex flex-col items-center gap-5 text-center">
        <IconBadge>
          <CloudOff />
        </IconBadge>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-(--lp-ink) sm:text-3xl">
            We couldn&apos;t open your shop
          </h1>
          <p role="alert" className="font-body text-sm text-(--lp-muted) sm:text-base">
            {message}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2.5">
          <Button onClick={onRetry} pending={retrying} size="lg" className="w-full">
            Try again
          </Button>
          <Button variant="outline" onClick={onSignOut} size="lg" className="w-full">
            Sign out
          </Button>
        </div>
      </AuthCard>
    </AuthCenteredLayout>
  );
}
