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
        "rounded-[1.25rem] transition-[background-color,transform] duration-150 ease-out",
        variant === "default" && "bg-card text-card-foreground ring-1 ring-border",
        (variant === "forest" || variant === "balance") &&
          "relative overflow-hidden bg-green text-white dark:bg-green-2",
        variant === "interactive" &&
          "bg-card text-card-foreground ring-1 ring-border hover:bg-bg-2 active:scale-[0.99] dark:hover:bg-bg-3",
        variant === "dashed" && "border-2 border-dashed border-border bg-card",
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
