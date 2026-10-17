import type { TMembershipRole } from "@/interface";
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
  items?: IActivityItem[];
  className?: string;
}

export function ActivityFeedCard({
  role = "owner",
  items = [],
  className,
}: ActivityFeedCardProps) {
  // If not owner, filter out price changes (which are owner-confidential)
  const feed = role === "owner" ? items : items.filter((x) => x.type !== "price");

  return (
    <section
      aria-labelledby="activity-feed-title"
      className={cn(
        "flex flex-col rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]",
        className,
      )}
    >
      <h3 id="activity-feed-title" className="font-display text-lg font-bold text-charcoal mb-4">
        Recent activity
      </h3>

      {feed.length === 0 ? (
        <div className="py-8 text-center text-xs text-stone">
          No recent activity recorded yet. Events from registers, shifts, and catalog edits will appear here.
        </div>
      ) : (
        <ul className="flex flex-col gap-3 text-sm">
          {feed.map((item) => (
            <li key={item.id} className="flex items-start gap-3">
              <span
                className={cn(
                  "size-2 rounded-full shrink-0 mt-1.5",
                  item.tone === "danger" && "bg-red-500",
                  item.tone === "warn" && "bg-amber-500",
                  item.tone === "neutral" && "bg-stone",
                  item.tone === "ok" && "bg-emerald-600",
                )}
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-charcoal truncate">{item.title}</div>
                <div className="text-xs text-stone truncate">{item.detail}</div>
              </div>
              <span className="text-xs text-stone shrink-0">{item.time}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
