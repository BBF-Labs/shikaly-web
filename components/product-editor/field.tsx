import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export const FIELD_INPUT_CLASS = "text-base";

export interface FieldProps {
  label: string;
  hint?: string;
  className?: string;
  children: (id: string) => ReactNode;
}

export function Field({ label, hint, className, children }: FieldProps) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      {children(id)}
      {hint ? <p className="text-xs text-stone dark:text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export interface EditorSectionProps {
  id?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function EditorSection({ id, title, description, action, children, className }: EditorSectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-20 rounded-[1.25rem] bg-card p-4 ring-1 ring-border md:p-6", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
          {description ? <p className="mt-1 text-sm text-stone dark:text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
