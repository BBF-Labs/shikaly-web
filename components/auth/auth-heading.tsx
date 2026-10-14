import { cn } from "@/lib/utils";

export interface AuthHeadingProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "start" | "center";
  className?: string;
}

/** The title and supporting line at the top of every account form. */
export function AuthHeading({ title, description, align = "start", className }: AuthHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 sm:gap-3 lg:gap-1.5 xl:gap-2",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <h1 className="font-display text-[1.875rem] leading-[1.1] font-extrabold tracking-tight text-charcoal sm:text-4xl lg:text-[1.875rem] xl:text-[2.125rem]">
        {title}
      </h1>
      {description && (
        <p className="max-w-sm font-body text-sm text-stone sm:text-base lg:text-[0.9375rem]">
          {description}
        </p>
      )}
    </div>
  );
}
