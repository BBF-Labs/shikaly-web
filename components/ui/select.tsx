import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

export type SelectProps<Value = string> = SelectPrimitive.Root.Props<Value>

type SelectOption = { value: string | number; label: React.ReactNode }

function collectItemOptions(node: React.ReactNode, options: SelectOption[]) {
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) return
    const element = child as React.ReactElement<{
      children?: React.ReactNode
      value?: unknown
    }>
    if (element.type === SelectItem) {
      const { value, children } = element.props
      if (typeof value === "string" || typeof value === "number") {
        options.push({ value, label: children })
      }
      return
    }
    if (element.props?.children) collectItemOptions(element.props.children, options)
  })
}

function Select<Value = string>({ items, children, ...props }: SelectProps<Value>) {
  const resolvedItems = React.useMemo(() => {
    if (items !== undefined) return items
    const options: SelectOption[] = []
    collectItemOptions(children, options)
    return options.length > 0 ? options : undefined
  }, [items, children])

  return (
    <SelectPrimitive.Root
      data-slot="select"
      items={resolvedItems as SelectProps<Value>["items"]}
      {...props}
    >
      {children}
    </SelectPrimitive.Root>
  )
}

function SelectGroup(
  props: React.ComponentProps<typeof SelectPrimitive.Group>
) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("truncate", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  children,
  size = "default",
  hideChevron = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default";
  hideChevron?: boolean;
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-full items-center justify-between gap-2 border-[1.5px] border-border bg-white px-3.5 py-2 text-sm text-ink shadow-none outline-none transition-all duration-150 data-placeholder:text-muted/60 hover:border-ink hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--ink)] focus-visible:border-ink focus-visible:shadow-[3px_3px_0_var(--ink)] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none disabled:shadow-none data-[size=default]:h-11 data-[size=default]:rounded-[12px] data-[size=sm]:h-9 data-[size=sm]:rounded-[10px] data-[size=sm]:px-3 data-[size=sm]:text-xs [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 dark:bg-card dark:border-border dark:text-foreground dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]",
        className
      )}
      {...props}
    >
      {children}
      {!hideChevron && (
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4 opacity-60" />
        </SelectPrimitive.Icon>
      )}
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  sideOffset = 6,
  align = "start",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Popup> &
  Pick<
    React.ComponentProps<typeof SelectPrimitive.Positioner>,
    "sideOffset" | "align"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        align={align}
        className="z-[70]"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto overflow-x-hidden rounded-[14px] border-[1.5px] border-ink bg-white p-1.5 text-ink shadow-[4px_4px_0_var(--ink)] dark:bg-card dark:border-border dark:text-foreground dark:shadow-[4px_4px_0_var(--foreground)]",
            className
          )}
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-2 rounded-[8px] py-2 pl-3 pr-8 text-sm font-medium text-ink outline-none select-none transition-all duration-150 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-sand/80 data-highlighted:text-ink data-highlighted:translate-x-0.5 data-[state=checked]:bg-emerald-50 data-[state=checked]:text-[#0F5132] data-[state=checked]:font-semibold dark:text-foreground dark:data-highlighted:bg-muted/30 dark:data-[state=checked]:bg-emerald-950/40 dark:data-[state=checked]:text-emerald-300",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 flex size-4 items-center justify-center text-[#0F5132] dark:text-emerald-400">
        <Check className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
