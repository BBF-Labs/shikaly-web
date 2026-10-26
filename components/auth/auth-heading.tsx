import { cn } from "@/lib/utils";

export interface AuthHeadingProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "start" | "center";
  className?: string;
  descriptionClassName?: string;
}

/** The title and supporting line at the top of every account form. */
export function AuthHeading({
  title,
  description,
  align = "start",
  className,
  descriptionClassName,
}: AuthHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <h1 className="text-[clamp(2rem,3.4vw,3rem)] leading-none font-semibold tracking-[-0.035em] text-(--lp-ink)">
        {title}
      </h1>
      {description && (
        <p
          className={cn(
            "text-[18px] text-(--lp-muted)",
            descriptionClassName ?? "max-w-sm",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
