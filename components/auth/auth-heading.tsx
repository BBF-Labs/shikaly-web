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
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <h1 className="font-display text-[2rem] leading-[1.1] font-extrabold tracking-tight text-charcoal sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="max-w-sm font-body text-base text-stone sm:text-[1.0625rem]">
          {description}
        </p>
      )}
    </div>
  );
}
