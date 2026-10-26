import { Inbox } from "lucide-react";
import type { IAuthority, TMembershipRole } from "@/interface";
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
    <section className={cn("flex flex-col rounded-[1.25rem] bg-(--lp-black) p-5 text-(--lp-black-ink) sm:p-6", className)}>
      <div className="flex flex-row items-center justify-between gap-3 pb-4">
        <h3 className="text-base font-medium opacity-80">Recent activity</h3>
        {feed.length > 0 && (
          <span className="rounded-full bg-(--lp-bg) px-3 py-1 text-base font-medium text-(--lp-ink)">
            {feed.length} events
          </span>
        )}
      </div>

      <div>
        {feed.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <div className="mb-4 grid size-14 shrink-0 place-items-center rounded-full bg-(--lp-bg) text-(--lp-ink)">
              <Inbox className="size-6" aria-hidden="true" />
            </div>
            <p className="text-lg font-semibold">
              {isLoading ? "Loading activity…" : isError ? "Activity could not be loaded" : "No recent activity"}
            </p>
            <p className="mt-1 max-w-xs text-base opacity-80">
              {isError
                ? "Check your connection and refresh the page."
                : "Events from registers, shifts, and catalog edits will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-y-auto max-h-72 pr-1.5 overscroll-contain">
            <ul className="flex flex-col gap-2">
              {feed.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 rounded-[1rem] bg-(--lp-bg) p-3.5 text-(--lp-ink)"
                >
                  <span
                    className={cn(
                      "size-3 rounded-full shrink-0 mt-1.5",
                      item.tone === "danger" && "bg-(--lp-ember)",
                      item.tone === "warn" && "bg-(--lp-ember)",
                      item.tone === "neutral" && "bg-(--lp-muted)",
                      item.tone === "ok" && "bg-(--lp-green)",
                    )}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{item.title}</div>
                    <div className="text-sm text-(--lp-muted) truncate">{item.detail}</div>
                  </div>
                  <span className="text-sm text-(--lp-muted) shrink-0">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
