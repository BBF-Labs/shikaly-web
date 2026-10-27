"use client";

import { cn } from "@/lib/utils";

export interface IEditorSectionLink {
  id: string;
  label: string;
}

export interface SectionNavProps {
  sections: IEditorSectionLink[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function SectionNav({ sections, activeId, onSelect }: SectionNavProps) {
  return (
    <nav aria-label="Jump to section" className="no-scrollbar sticky top-0 z-20 -mx-1 flex w-fit max-w-full gap-1.5 overflow-x-auto bg-(--lp-bg) px-1 py-2">
      {sections.map((section) => {
        const active = section.id === activeId;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={active ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onSelect(section.id);
            }}
            className={cn(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium outline-none transition-[background-color,transform] duration-150 select-none active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
              active ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
            )}
          >
            {section.label}
          </a>
        );
      })}
    </nav>
  );
}
