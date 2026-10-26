"use client";

import { Check, FolderTree, Laptop, ListOrdered, Moon, Sun, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { useAppearance, type TNavItemsStyle } from "@/hooks/use-appearance";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

import { PageHeader } from "./page-header";
import { Panel } from "./panel";

export interface AppearanceViewProps {
  className?: string;
}

interface Choice<T extends string> {
  value: T;
  label: string;
  description: string;
  icon: LucideIcon;
}

const THEME_CHOICES: Choice<"light" | "dark" | "system">[] = [
  { value: "light", label: "Light", description: "Warm cream background for daytime selling.", icon: Sun },
  { value: "dark", label: "Dark", description: "Deep green tones that are easier on the eyes at night.", icon: Moon },
  { value: "system", label: "Match this device", description: "Follows the light or dark setting of your tablet or computer.", icon: Laptop },
];

const MENU_CHOICES: Choice<TNavItemsStyle>[] = [
  { value: "grouped", label: "Grouped", description: "Sell, Stock, Staff and Business sections that open and close.", icon: FolderTree },
  { value: "flat", label: "One list", description: "Every page in a single list, one click away.", icon: ListOrdered },
];

function ChoiceTiles<T extends string>({
  label,
  value,
  choices,
  onSelect,
}: {
  label: string;
  value: T | undefined;
  choices: Choice<T>[];
  onSelect: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {choices.map(({ value: option, label: title, description, icon: Icon }) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(option)}
            className={cn(
              "flex min-h-32 cursor-pointer flex-col justify-between gap-4 rounded-[1.25rem] p-4 text-left outline-none transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
              selected ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-bg) text-(--lp-ink) hover:bg-(--lp-raise)",
            )}
          >
            <span className="flex items-start justify-between">
              <Icon className="size-6" aria-hidden="true" />
              {selected && <Check className="size-5" aria-hidden="true" />}
            </span>
            <span>
              <span className="block text-lg font-semibold">{title}</span>
              <span className={cn("mt-0.5 block text-[0.9375rem]", selected ? "opacity-80" : "text-(--lp-muted)")}>{description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function SwitchRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1rem] bg-(--lp-bg) p-4">
      <div className="min-w-0">
        <p className="text-base font-semibold">{title}</p>
        <p className="mt-0.5 text-[0.9375rem] text-(--lp-muted)">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full outline-none transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
          checked ? "bg-(--lp-ink)" : "bg-(--lp-raise)",
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 size-6 rounded-full bg-(--lp-bg) transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
            checked && "translate-x-6",
          )}
        />
      </button>
    </div>
  );
}

export function AppearanceView({ className }: AppearanceViewProps) {
  const { theme, setTheme } = useTheme();
  const { navItemsStyle, setNavItemsStyle, sidebarCollapsed, setSidebarCollapsed, highContrast, setHighContrast } = useAppearance();

  return (
    <div className={cn("flex w-full flex-col gap-6", className)}>
      <PageHeader title="Appearance" description="How Shikaly looks on this device. These choices stay on this device only." />

      <Panel title="Theme" className="flex flex-col">
        <ChoiceTiles
          label="Theme"
          value={theme as "light" | "dark" | "system" | undefined}
          choices={THEME_CHOICES}
          onSelect={(next) => setTheme(next)}
        />
      </Panel>

      <Panel title="Menu">
        <div className="flex flex-col gap-2">
          <ChoiceTiles
            label="Menu layout"
            value={navItemsStyle}
            choices={MENU_CHOICES}
            onSelect={(style) => {
              setNavItemsStyle(style);
              toast.success(style === "flat" ? "Menu shown as one list" : "Menu shown in groups");
            }}
          />
          <SwitchRow
            title="Compact menu"
            description="Shrinks the menu to icons so pages get more room."
            checked={sidebarCollapsed}
            onChange={(value) => {
              setSidebarCollapsed(value);
              toast.success(value ? "Compact menu on" : "Full menu restored");
            }}
          />
        </div>
      </Panel>

      <Panel title="Readability">
        <SwitchRow
          title="High contrast"
          description="Stronger text and outlines for bright shops and outdoor stalls."
          checked={highContrast}
          onChange={(value) => {
            setHighContrast(value);
            toast.success(value ? "High contrast on" : "Standard contrast restored");
          }}
        />
      </Panel>
    </div>
  );
}
