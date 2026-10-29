"use client";

import { Truck } from "lucide-react";
import { useMemo } from "react";

import { EntityCombobox, type IEntityOption, type IEntityOptionGroup } from "./entity-combobox";

export interface SupplierComboboxProps {
  id?: string;
  value: string;
  onChange: (name: string, supplierId?: string) => void;
  suppliers?: IEntityOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "default";
}

const EMPTY_SUPPLIERS: IEntityOption[] = [];

export function SupplierCombobox({
  suppliers = EMPTY_SUPPLIERS,
  placeholder = "Search or add a supplier…",
  ...props
}: SupplierComboboxProps) {
  const groups = useMemo(
    (): IEntityOptionGroup[] => [{ key: "recent", label: "Recent suppliers", icon: Truck, items: suppliers }],
    [suppliers],
  );

  return (
    <EntityCombobox
      {...props}
      groups={groups}
      icon={Truck}
      entityLabel="supplier"
      placeholder={placeholder}
      emptyText="No suppliers yet. Type a name to add one."
    />
  );
}
