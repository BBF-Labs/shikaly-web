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
    <nav aria-label="Jump to section" className="sticky top-0 z-20 -mx-4 bg-background px-4 py-2 md:mx-0 md:px-0">
      <ul className="flex gap-1.5 overflow-x-auto rounded-full bg-card p-1.5 ring-1 ring-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map((section) => {
          const active = section.id === activeId;
          return (
            <li key={section.id} className="shrink-0">
              <a
                href={`#${section.id}`}
                aria-current={active ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  onSelect(section.id);
                }}
                className={cn(
                  "inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold transition-colors duration-150 ease-out select-none outline-none focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-[0.97] md:h-10",
                  active ? "bg-foreground text-background" : "text-stone hover:bg-muted hover:text-foreground dark:text-muted-foreground",
                )}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
