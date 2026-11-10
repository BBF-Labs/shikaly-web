"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { IPermissionGroup } from "@/interface";

export interface PermissionPickerProps {
  groups: IPermissionGroup[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
}

export function PermissionPicker({ groups, value, onChange, disabled = false }: PermissionPickerProps) {
  const [search, setSearch] = useState("");
  const selected = useMemo(() => new Set(value), [value]);
  const query = search.trim().toLowerCase();

  const visibleGroups = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          shown: query
            ? group.permissions.filter(
                (permission) =>
                  permission.name.toLowerCase().includes(query) ||
                  permission.description.toLowerCase().includes(query) ||
                  group.group.toLowerCase().includes(query),
              )
            : group.permissions,
        }))
        .filter((group) => group.shown.length > 0),
    [groups, query],
  );

  const setKeys = (keys: string[], on: boolean) => {
    const next = new Set(selected);
    for (const key of keys) {
      if (on) next.add(key);
      else next.delete(key);
    }
    onChange([...next]);
  };

  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        aria-label="Search permissions"
        leftIcon={<Search className="size-4" aria-hidden="true" />}
        value={search}
        placeholder="Search what this role can do"
        onChange={(event) => setSearch(event.target.value)}
      />

      {visibleGroups.length === 0 ? (
        <p className="rounded-[1rem] bg-(--lp-surface) p-4 text-sm text-(--lp-muted)">Nothing matches that search.</p>
      ) : null}

      {visibleGroups.map((group) => {
        const keys = group.permissions.map((permission) => permission.key);
        const count = keys.filter((key) => selected.has(key)).length;
        return (
          <section key={group.module} className="rounded-[1.25rem] bg-(--lp-surface) p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-(--lp-ink)">{group.group}</h3>
                <p className="text-sm text-(--lp-muted)">
                  {count} of {keys.length} allowed
                </p>
              </div>
              <Switch
                label={`Allow everything in ${group.group}`}
                checked={count === keys.length}
                disabled={disabled}
                onCheckedChange={(on) => setKeys(keys, on)}
              />
            </div>

            <ul className="mt-3 flex flex-col gap-1">
              {group.shown.map((permission) => (
                <li key={permission.key} className="flex items-center justify-between gap-4 rounded-[1rem] bg-(--lp-bg) px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[0.9375rem] font-medium text-(--lp-ink)">{permission.name}</p>
                    <p className="text-sm text-(--lp-muted)">{permission.description}</p>
                  </div>
                  <Switch
                    label={permission.name}
                    checked={selected.has(permission.key)}
                    disabled={disabled}
                    onCheckedChange={(on) => setKeys([permission.key], on)}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
