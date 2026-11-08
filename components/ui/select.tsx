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
        "border-[1.5px] border-(--lp-ink)/35 hover:border-(--lp-ink)/60 focus-visible:border-(--lp-ink) aria-invalid:border-(--lp-ember) flex w-full items-center justify-between gap-2 bg-(--lp-bg,var(--bg)) px-4 py-2 text-[0.9375rem] text-(--lp-ink,var(--ink)) outline-none transition-[background-color,box-shadow] duration-150 data-placeholder:text-(--lp-muted,var(--muted)) hover:bg-(--lp-raise,var(--bg-2)) focus-visible:ring-4 focus-visible:ring-(--lp-ink,var(--ink))/30 disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-11 data-[size=default]:rounded-full data-[size=sm]:h-9 data-[size=sm]:rounded-full data-[size=sm]:px-3 data-[size=sm]:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
            "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto overflow-x-hidden rounded-[1rem] bg-(--lp-surface,var(--card)) p-1.5 text-(--lp-ink,var(--ink))",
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
        "relative flex w-full cursor-pointer items-center gap-2 rounded-full py-2 pl-3 pr-8 text-[0.9375rem] font-medium text-(--lp-ink,var(--ink)) outline-none select-none transition-[background-color] duration-150 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-(--lp-raise,var(--bg-2)) data-[state=checked]:bg-(--lp-mint,var(--mint)) data-[state=checked]:text-(--lp-mint-ink,var(--mint-ink)) data-[state=checked]:font-semibold",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2.5 flex size-4 items-center justify-center text-green-3 dark:text-mint dark:text-emerald-400">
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
        "px-2 py-1.5 text-sm font-medium text-(--lp-muted,var(--muted))",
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
      className={cn("-mx-1 my-1 h-px bg-(--lp-raise,var(--bg-2))", className)}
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
