"use client";

import { Store, Tag } from "lucide-react";
import { useMemo } from "react";

import {
  getCategoryKey,
  mergeAndDeduplicateCategories,
  normalizeCategoryName,
} from "@/lib";
import { EntityCombobox, type IEntityOptionGroup } from "./entity-combobox";

export interface CategoryComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string, categoryId?: string) => void;
  businessType?: string | null;
  existingCategories?: (string | { id?: string; name: string; slug?: string })[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "default";
  allowAll?: boolean;
  allLabel?: string;
  allowCustom?: boolean;
}

const categoryCreateLabel = (name: string) => `Use "${name}"`;

export function CategoryCombobox({
  businessType = "retail",
  existingCategories = [],
  placeholder = "Search or enter category…",
  allLabel = "All Categories",
  ...props
}: CategoryComboboxProps) {
  const groups = useMemo((): IEntityOptionGroup[] => {
    const { all } = mergeAndDeduplicateCategories({ businessType, existingCategories });
    const cleaned = businessType ? businessType.replace(/[_-]/g, " ") : "";
    const displayBusinessType = cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "General Store";

    return [
      {
        key: "suggested",
        label: `Suggested for ${displayBusinessType}`,
        icon: Store,
        items: all.filter((item) => item.isSuggested),
      },
      {
        key: "existing",
        label: "Store Categories",
        icon: Tag,
        items: all.filter((item) => item.isExisting),
      },
    ];
  }, [businessType, existingCategories]);

  return (
    <EntityCombobox
      {...props}
      groups={groups}
      icon={Tag}
      entityLabel="category"
      normalize={normalizeCategoryName}
      matchKey={getCategoryKey}
      createLabel={categoryCreateLabel}
      emptyText="No matching categories found. Type a name to create one."
      placeholder={placeholder}
      allLabel={allLabel}
    />
  );
}
