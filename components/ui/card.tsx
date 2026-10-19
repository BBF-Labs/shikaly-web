import * as React from "react";
import { cn } from "@/lib/utils";

function Card({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<"div"> & {
  variant?: "default" | "forest" | "balance" | "interactive" | "dashed";
  size?: "sm" | "default";
}) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      data-size={size}
      className={cn(
        "rounded-[12px] transition-all",
        variant === "default" &&
          "border-[1.5px] border-border bg-card text-card-foreground shadow-xs dark:bg-card dark:border-border",
        (variant === "forest" || variant === "balance") &&
          "relative overflow-hidden rounded-[12px] bg-[#092E1E] text-white shadow-[4px_4px_0_#f15a24]",
        variant === "interactive" &&
          "border-[1.5px] border-border bg-card text-card-foreground shadow-xs hover:border-ink hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)] dark:bg-card dark:border-border dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]",
        variant === "dashed" &&
          "border-2 border-dashed border-border bg-card dark:bg-card dark:border-border",
        className
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 p-6", className)}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-normal font-semibold text-charcoal dark:text-foreground",
        className
      )}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("self-start justify-self-end", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center p-6 pt-0", className)}
      {...props}
    />
  );
}

function CardIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-icon"
      className={cn(
        "size-12 rounded-[12px] bg-stone/10 flex items-center justify-center text-charcoal dark:bg-muted dark:text-foreground shrink-0 mb-3 [&_svg]:size-6",
        className
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  CardIcon,
};
