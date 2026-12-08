"use client";

import { Check } from "lucide-react";
import { useId, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { IPermissionGroup } from "@/interface";
import { cn } from "@/lib/utils";

import { PermissionPicker } from "./permission-picker";

export interface CreateRoleDraft {
  name: string;
  description: string;
  permissions: string[];
}

export interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: IPermissionGroup[];
  roles: { id: string; name: string; permissions: string[] }[];
  creating: boolean;
  error: string | null;
  onCreate: (draft: CreateRoleDraft) => void;
}

const STEPS = ["Details", "Permissions", "Review"] as const;
const BLANK = "blank";
const FULL_ACCESS = "*";

export function CreateRoleDialog({ open, onOpenChange, groups, roles, creating, error, onCreate }: CreateRoleDialogProps) {
  const nameId = useId();
  const descriptionId = useId();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startFrom, setStartFrom] = useState(BLANK);
  const [permissions, setPermissions] = useState<string[]>([]);

  const allKeys = useMemo(() => groups.flatMap((group) => group.permissions.map((permission) => permission.key)), [groups]);
  const startOptions = useMemo(
    () => [{ value: BLANK, label: "Nothing, I'll choose everything" }, ...roles.map((role) => ({ value: role.id, label: `Same as ${role.name}` }))],
    [roles],
  );
  const chosenGroups = groups
    .map((group) => ({ ...group, chosen: group.permissions.filter((permission) => permissions.includes(permission.key)) }))
    .filter((group) => group.chosen.length > 0);
  const nameTaken = roles.some((role) => role.name.trim().toLowerCase() === name.trim().toLowerCase());
  const canContinue = step === 0 ? name.trim() !== "" && !nameTaken : step === 1 ? permissions.length > 0 : true;

  const reset = () => {
    setStep(0);
    setName("");
    setDescription("");
    setStartFrom(BLANK);
    setPermissions([]);
  };

  const handleStartFrom = (value: string) => {
    setStartFrom(value);
    const source = roles.find((role) => role.id === value)?.permissions ?? [];
    setPermissions(source.includes(FULL_ACCESS) ? allKeys : source.filter((key) => allKeys.includes(key)));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] max-w-2xl flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold tracking-tight">Create a custom role</DialogTitle>
          <DialogDescription className="text-sm text-(--lp-muted)">
            Name the role, choose exactly what it can do, then check it over.
          </DialogDescription>
        </DialogHeader>

        <ol className="flex flex-wrap gap-2" aria-label="Steps">
          {STEPS.map((label, index) => (
            <li
              key={label}
              aria-current={index === step ? "step" : undefined}
              className={cn(
                "inline-flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-sm font-medium",
                index === step ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-muted)",
              )}
            >
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full text-xs font-semibold",
                  index === step ? "bg-(--lp-bg) text-(--lp-ink)" : index < step ? "bg-(--lp-mint) text-(--lp-mint-ink)" : "bg-(--lp-raise) text-(--lp-ink)",
                )}
              >
                {index < step ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : index + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>

        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          {step === 0 ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={nameId} className="text-sm font-medium">
                  Role name
                </label>
                <Input
                  id={nameId}
                  value={name}
                  maxLength={80}
                  placeholder="Shift supervisor"
                  aria-invalid={nameTaken || undefined}
                  onChange={(event) => setName(event.target.value)}
                />
                {nameTaken ? <p className="text-sm text-destructive">You already have a role with this name.</p> : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={descriptionId} className="text-sm font-medium">
                  What is this role for? <span className="font-normal text-(--lp-muted)">(optional)</span>
                </label>
                <textarea
                  id={descriptionId}
                  rows={2}
                  value={description}
                  maxLength={255}
                  placeholder="Opens and closes the shop and approves refunds."
                  onChange={(event) => setDescription(event.target.value)}
                  className="w-full rounded-[1rem] border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) px-3.5 py-2.5 text-[0.9375rem] text-(--lp-ink) outline-none placeholder:text-(--lp-muted) hover:border-(--lp-ink)/60 focus-visible:border-(--lp-ink) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium">Start from</p>
                <Select items={startOptions} value={startFrom} onValueChange={(value) => value && handleStartFrom(value)}>
                  <SelectTrigger aria-label="Start from an existing role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {startOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-(--lp-muted)">You can switch anything on or off in the next step.</p>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            groups.length > 0 ? (
              <PermissionPicker groups={groups} value={permissions} onChange={setPermissions} disabled={creating} />
            ) : (
              <div className="h-40 animate-pulse rounded-[1.25rem] bg-(--lp-surface)" aria-busy="true" aria-label="Loading permissions" />
            )
          ) : null}

          {step === 2 ? (
            <div className="flex flex-col gap-3">
              <div className="rounded-[1.25rem] bg-(--lp-surface) p-4">
                <p className="text-lg font-semibold tracking-tight">{name.trim()}</p>
                {description.trim() ? <p className="text-sm text-(--lp-muted)">{description.trim()}</p> : null}
                <p className="mt-2 text-sm font-medium">
                  Can do {permissions.length} of {allKeys.length} things
                </p>
              </div>
              {chosenGroups.map((group) => (
                <div key={group.module} className="rounded-[1.25rem] bg-(--lp-surface) p-4">
                  <p className="font-semibold">{group.group}</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {group.chosen.map((permission) => (
                      <li key={permission.key} className="rounded-full bg-(--lp-bg) px-3 py-1 text-sm">
                        {permission.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-(--lp-muted)">{step > 0 ? `${permissions.length} allowed` : null}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={creating} onClick={() => (step === 0 ? onOpenChange(false) : setStep(step - 1))}>
              {step === 0 ? "Cancel" : "Back"}
            </Button>
            {step < STEPS.length - 1 ? (
              <Button type="button" variant="forest" size="sm" disabled={!canContinue} onClick={() => setStep(step + 1)} arrow>
                Continue
              </Button>
            ) : (
              <Button
                type="button"
                variant="forest"
                size="sm"
                pending={creating}
                onClick={() => onCreate({ name: name.trim(), description: description.trim(), permissions })}
              >
                Create role
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
