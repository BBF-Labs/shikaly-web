import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

export interface InputProps extends Omit<React.ComponentProps<"input">, "size"> {
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  pill?: boolean
  size?: "default" | "sm"
}

function Input({
  className,
  type,
  leftIcon,
  rightIcon,
  pill = false,
  size = "default",
  ...props
}: InputProps) {
  const inputElement = (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 border-[1.5px] border-border bg-white text-sm text-ink transition-all outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted/60 placeholder:font-normal hover:border-stone-400 focus-visible:border-ink focus-visible:shadow-[3px_3px_0_var(--ink)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-card dark:border-border dark:text-foreground dark:focus-visible:border-foreground dark:focus-visible:shadow-[3px_3px_0_var(--foreground)] dark:aria-invalid:border-destructive/50",
        size === "sm" ? "h-9 rounded-[10px] text-xs py-1.5" : "h-11 rounded-[12px] py-2",
        pill ? "rounded-full" : "",
        leftIcon ? "pr-4 pl-11" : "px-3.5",
        rightIcon ? "pr-11" : "",
        className
      )}
      {...props}
    />
  )

  if (leftIcon || rightIcon) {
    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone/80 dark:text-muted-foreground [&_svg]:size-4">
            {leftIcon}
          </div>
        )}
        {inputElement}
        {rightIcon && (
          <div className="absolute top-1/2 right-3.5 -translate-y-1/2 text-stone/80 dark:text-muted-foreground [&_svg]:size-4">
            {rightIcon}
          </div>
        )}
      </div>
    )
  }

  return inputElement
}

export { Input }

