import { Inbox } from "lucide-react";
import type { IAuthority, TMembershipRole } from "@/interface";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { can, isBusinessAdmin } from "@/lib";
import { cn } from "@/lib/utils";

export interface IActivityItem {
  id: string;
  type: "void" | "disc" | "price" | "exp" | "sign" | "shift";
  title: string;
  detail: string;
  time: string;
  tone: "danger" | "warn" | "neutral" | "ok";
}

export interface ActivityFeedCardProps {
  role?: TMembershipRole;
  authorities?: IAuthority[];
  items?: IActivityItem[];
  isLoading?: boolean;
  isError?: boolean;
  className?: string;
}

export function ActivityFeedCard({
  role = "owner",
  authorities,
  items = [],
  isLoading = false,
  isError = false,
  className,
}: ActivityFeedCardProps) {
  // If user does not have permission to manage catalog prices or admin, filter out price changes (confidential)
  const canSeePricing =
    authorities && authorities.length > 0
      ? can(authorities, "catalog.prices.manage") ||
        can(authorities, "*") ||
        isBusinessAdmin(authorities)
      : (role === "owner" || role === "business_administrator");

  const feed = canSeePricing ? items : items.filter((x) => x.type !== "price");

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-row items-center justify-between p-5 pb-3">
        <CardTitle className="font-heading text-base font-bold">
          Recent activity
        </CardTitle>
        {feed.length > 0 && (
          <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full">
            {feed.length} events
          </span>
        )}
      </CardHeader>

      <CardContent className="p-5 pt-0">
        {feed.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <div className="mb-3 grid size-12 shrink-0 aspect-square place-items-center rounded-[12px] bg-forest text-mint shadow-[3px_3px_0_var(--color-ember)] [&_svg]:size-5 [&_svg]:aspect-square [&_svg]:shrink-0">
              <Inbox className="size-5 text-mint" aria-hidden="true" />
            </div>
            <p className="font-heading text-sm font-bold text-foreground">
              {isLoading ? "Loading activity…" : isError ? "Activity could not be loaded" : "No recent activity"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground max-w-xs">
              {isError
                ? "Check your connection and refresh the page."
                : "Events from registers, shifts, and catalog edits will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-y-auto max-h-72 pr-1.5 overscroll-contain">
            <ul className="flex flex-col gap-2.5 text-sm">
              {feed.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 p-2.5 rounded-xl border border-border/50 bg-muted/20 hover:bg-muted/50 transition-colors"
                >
                  <span
                    className={cn(
                      "size-2 rounded-full shrink-0 mt-1.5",
                      item.tone === "danger" && "bg-destructive",
                      item.tone === "warn" && "bg-amber-500",
                      item.tone === "neutral" && "bg-muted-foreground/60",
                      item.tone === "ok" && "bg-emerald-600",
                    )}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs text-foreground truncate">{item.title}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{item.detail}</div>
                  </div>
                  <span className="text-[11px] text-muted-foreground shrink-0">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
