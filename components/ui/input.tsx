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
        "border-[1.5px] border-(--lp-ink)/35 hover:border-(--lp-ink)/60 focus-visible:border-(--lp-ink) aria-invalid:border-(--lp-ember) w-full min-w-0 bg-(--lp-bg,var(--bg)) text-[0.9375rem] text-(--lp-ink,var(--ink)) transition-[background-color,box-shadow] duration-150 outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-(--lp-ink,var(--ink)) placeholder:text-(--lp-muted,var(--muted)) placeholder:font-normal focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-4 aria-invalid:ring-destructive/30 md:text-[0.9375rem]",
        size === "sm" ? "h-9 rounded-full text-sm py-1.5" : "h-11 rounded-full py-2",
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
          <div className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-(--lp-muted,var(--muted)) [&_svg]:size-4">
            {leftIcon}
          </div>
        )}
        {inputElement}
        {rightIcon && (
          <div className="absolute top-1/2 right-3.5 -translate-y-1/2 text-(--lp-muted,var(--muted)) [&_svg]:size-4">
            {rightIcon}
          </div>
        )}
      </div>
    )
  }

  return inputElement
}

export { Input }

