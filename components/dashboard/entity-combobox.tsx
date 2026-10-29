"use client";

import { Check, ChevronDown, type LucideIcon, Plus, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { displayName, nameKey } from "@/lib";
import { cn } from "@/lib/utils";

export interface IEntityOption {
  id?: string;
  name: string;
}

export interface IEntityOptionGroup {
  key: string;
  label: string;
  icon: LucideIcon;
  items: IEntityOption[];
}

export interface EntityComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string, entityId?: string) => void;
  groups: IEntityOptionGroup[];
  icon: LucideIcon;
  entityLabel: string;
  normalize?: (raw: string) => string;
  matchKey?: (name: string) => string;
  createLabel?: (name: string) => string;
  emptyText?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "default";
  allowAll?: boolean;
  allLabel?: string;
  allowCustom?: boolean;
}

type TVisibleItem =
  | { type: "all"; name: string }
  | { type: "custom"; name: string }
  | { type: "option"; name: string; id?: string; group: string };

const OPTION_CLASS =
  "relative flex h-auto w-full cursor-pointer justify-start items-center gap-2 rounded-[7px] py-1.5 pl-2.5 pr-7 text-xs font-medium text-ink outline-none select-none transition-all duration-150 border-0 hover:bg-(--lp-surface) hover:text-ink dark:hover:bg-(--lp-surface) shadow-none hover:shadow-none";
const ICON_BUTTON_CLASS =
  "size-7 rounded-[8px] text-(--lp-muted) hover:bg-(--lp-raise) hover:text-(--lp-ink) dark:hover:text-foreground cursor-pointer outline-none transition-colors border-0 shadow-none";

const defaultCreateLabel = (name: string) => `Add "${name}"`;

export function EntityCombobox({
  id,
  value,
  onChange,
  groups,
  icon: EntityIcon,
  entityLabel,
  normalize = displayName,
  matchKey = nameKey,
  createLabel = defaultCreateLabel,
  emptyText,
  placeholder,
  disabled = false,
  className,
  size = "sm",
  allowAll = false,
  allLabel = "All",
  allowCustom = true,
}: EntityComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? `entity-combobox-${generatedId}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const { filteredGroups, exactMatch, customName } = useMemo(() => {
    const trimmed = value === "all" && allowAll ? "" : value.trim();
    const queryKey = matchKey(trimmed);
    const nextGroups = groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => !queryKey || matchKey(item.name).includes(queryKey)),
      }))
      .filter((group) => group.items.length > 0);
    const exact = queryKey
      ? (nextGroups.flatMap((group) => group.items).find((item) => matchKey(item.name) === queryKey) ?? null)
      : null;

    const normalized = trimmed ? normalize(trimmed) : "";
    return {
      filteredGroups: nextGroups,
      exactMatch: exact,
      customName: allowCustom && normalized && !exact ? normalized : null,
    };
  }, [groups, value, allowAll, allowCustom, matchKey, normalize]);

  const visibleItems = useMemo(() => {
    const items: TVisibleItem[] = [];
    if (allowAll) items.push({ type: "all", name: allLabel });
    if (customName) items.push({ type: "custom", name: customName });
    for (const group of filteredGroups) {
      for (const item of group.items) {
        items.push({ type: "option", name: item.name, id: item.id, group: group.key });
      }
    }
    return items;
  }, [allowAll, allLabel, customName, filteredGroups]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [value, open]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const findByName = (name: string) => {
    const key = matchKey(name);
    for (const group of groups) {
      const match = group.items.find((item) => matchKey(item.name) === key);
      if (match) return match;
    }
    return null;
  };

  const commit = (name: string, entityId?: string) => {
    onChange(name, entityId);
    setOpen(false);
    inputRef.current?.focus();
  };

  const commitTyped = (raw: string) => {
    const normalized = normalize(raw);
    if (!normalized) return;
    const match = findByName(normalized);
    commit(match?.name ?? normalized, match?.id);
  };

  const selectVisible = (item: TVisibleItem) => {
    if (item.type === "all") commit("all", undefined);
    else if (item.type === "custom") commitTyped(item.name);
    else commit(item.name, item.id);
  };

  const handleInputBlur = () => {
    if (!value || (allowAll && value === "all")) return;
    const normalized = normalize(value);
    const match = findByName(normalized);
    if (match) {
      onChange(match.name, match.id);
    } else if (normalized !== value) {
      onChange(normalized, undefined);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setOpen(true);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < visibleItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : visibleItems.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const highlighted = visibleItems[highlightedIndex];
      if (highlightedIndex >= 0 && highlighted) {
        selectVisible(highlighted);
      } else if (exactMatch) {
        commit(exactMatch.name, exactMatch.id);
      } else if (customName) {
        commitTyped(customName);
      } else if (filteredGroups[0]?.items[0]) {
        const first = filteredGroups[0].items[0];
        commit(first.name, first.id);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const isSelected = (name: string) => value !== "" && matchKey(value) === matchKey(name);
  const indexOf = (predicate: (item: TVisibleItem) => boolean) => visibleItems.findIndex(predicate);

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <Input
        id={inputId}
        ref={inputRef}
        type="text"
        size={size}
        disabled={disabled}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          if (!open) setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={handleInputBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-autocomplete="list"
        autoComplete="off"
        leftIcon={<EntityIcon className="size-3.5 text-(--lp-muted)" aria-hidden="true" />}
        rightIcon={
          value && value !== "all" && !disabled ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange(allowAll ? "all" : "", undefined);
                inputRef.current?.focus();
              }}
              className={ICON_BUTTON_CLASS}
              aria-label={`Clear ${entityLabel}`}
              title={`Clear ${entityLabel}`}
            >
              <X className="size-3.5 opacity-70 hover:opacity-100" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              disabled={disabled}
              onClick={() => {
                setOpen((prev) => !prev);
                inputRef.current?.focus();
              }}
              className={ICON_BUTTON_CLASS}
              aria-label={`Toggle ${entityLabel} options`}
            >
              <ChevronDown
                className={cn("size-3.5 opacity-60 transition-transform duration-150", open && "rotate-180")}
              />
            </Button>
          )
        }
      />

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-64 w-full overflow-y-auto overflow-x-hidden rounded-[1rem] border-[1.5px] border-border bg-card p-1.5 text-ink shadow-[3px_3px_0_var(--ink)] outline-none"
        >
          {allowAll && (
            <div className="mb-1">
              <Button
                type="button"
                role="option"
                variant="ghost"
                aria-selected={value === "all"}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commit("all", undefined)}
                className={cn(
                  OPTION_CLASS,
                  highlightedIndex === 0 && "bg-(--lp-surface) text-ink translate-x-0.5",
                  value === "all" && "bg-emerald-50 text-green-3 font-semibold dark:bg-emerald-950/40",
                )}
              >
                <EntityIcon className="size-3 text-(--lp-muted) shrink-0" />
                <span className="truncate">{allLabel}</span>
                {value === "all" && (
                  <span className="absolute right-2 flex size-3.5 items-center justify-center text-green-3">
                    <Check className="size-3.5" />
                  </span>
                )}
              </Button>
            </div>
          )}

          {customName && (
            <div className="mb-1 border-b border-border pb-1">
              <Button
                type="button"
                role="option"
                variant="ghost"
                aria-selected={false}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commitTyped(customName)}
                className={cn(
                  OPTION_CLASS,
                  "font-semibold text-green-3 hover:bg-emerald-50 dark:hover:bg-emerald-950/40",
                  visibleItems[highlightedIndex]?.type === "custom" && "bg-emerald-50 translate-x-0.5 dark:bg-emerald-950/40",
                )}
              >
                <Plus className="size-3.5 shrink-0 text-green-3" />
                <span className="truncate">{createLabel(customName)}</span>
              </Button>
            </div>
          )}

          {filteredGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <div key={group.key} className="mb-1">
                <div className="px-2 py-1 text-[10px] font-semibold text-(--lp-muted)">{group.label}</div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const checked = isSelected(item.name);
                    const itemIndex = indexOf(
                      (it) => it.type === "option" && it.group === group.key && it.name === item.name,
                    );
                    return (
                      <Button
                        key={`${group.key}-${item.id ?? item.name}`}
                        type="button"
                        role="option"
                        variant="ghost"
                        aria-selected={checked}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => commit(item.name, item.id)}
                        className={cn(
                          OPTION_CLASS,
                          itemIndex === highlightedIndex && "bg-(--lp-surface) text-ink translate-x-0.5",
                          checked && "bg-emerald-50 text-green-3 font-semibold dark:bg-emerald-950/40",
                        )}
                      >
                        <GroupIcon className="size-3 text-(--lp-muted) shrink-0" />
                        <span className="truncate">{item.name}</span>
                        {checked && (
                          <span className="absolute right-2 flex size-3.5 items-center justify-center text-green-3">
                            <Check className="size-3.5" />
                          </span>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredGroups.length === 0 && !customName && (
            <div className="py-5 text-center text-xs text-(--lp-muted)">
              {emptyText ?? `No matching ${entityLabel} found. Type a name to add one.`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
