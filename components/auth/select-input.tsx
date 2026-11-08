import { Select, type SelectProps } from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { fieldErrorId } from "./form-field";

/**
 * A native select delegating to the unified UI Select primitive.
 */
export function SelectInput({
  invalid,
  children,
  className: _className,
  ...props
}: SelectProps & { invalid?: boolean; className?: string }) {
  return (
    <Select
      {...props}
    >
      {children}
    </Select>
  );
}

