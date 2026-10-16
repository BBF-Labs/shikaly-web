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

const DEFAULT_ACTIVITIES: IActivityItem[] = [
  {
    id: "1",
    type: "void",
    title: "Receipt OSU-T02-004809 voided",
    detail: "Efua A. · approved by Kwesi B.",
    time: "4m",
    tone: "danger",
  },
  {
    id: "2",
    type: "disc",
    title: "15% discount approved",
    detail: "Kwesi B. (manager PIN) · GHS 42.00",
    time: "11m",
    tone: "warn",
  },
  {
    id: "3",
    type: "price",
    title: "Price changed: Panadol Extra",
    detail: "GHS 18.00 → GHS 19.50 · Ama M.",
    time: "38m",
    tone: "neutral",
  },
  {
    id: "4",
    type: "exp",
    title: "Expired item override",
    detail: "Cough syrup batch B221 · reason logged",
    time: "1h",
    tone: "danger",
  },
  {
    id: "5",
    type: "sign",
    title: "Cashier signed in",
    detail: "Yaw O. · East Legon T01",
    time: "1h",
    tone: "ok",
  },
  {
    id: "6",
    type: "shift",
    title: "Shift closed with variance",
    detail: "Akosua D. · −GHS 5.00",
    time: "2h",
    tone: "warn",
  },
];

export interface ActivityFeedCardProps {
  role?: TMembershipRole;
  items?: IActivityItem[];
  className?: string;
}

export function ActivityFeedCard({
  role = "owner",
  items = DEFAULT_ACTIVITIES,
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
    </section>
  );
}
