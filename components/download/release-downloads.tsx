"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, Plus } from "lucide-react";
import { useState } from "react";

export interface DownloadGroup {
  platform: string;
  files: { name: string; url: string; sizeMb: number | string }[];
}

export interface ReleaseDownloadsProps {
  groups: DownloadGroup[];
  variant?: "light" | "dark";
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function fileKind(name: string): string {
  const match = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1].toUpperCase() : "FILE";
}

export function ReleaseDownloads({ groups, variant = "light" }: ReleaseDownloadsProps) {
  const [open, setOpen] = useState<string | null>(groups[0]?.platform ?? null);
  const dark = variant === "dark";

  return (
    <div>
      <h3 className="text-[24px] font-semibold">Downloads</h3>
      <ul className="mt-4 grid gap-2">
        {groups.map((group) => {
          const isOpen = open === group.platform;
          return (
            <li
              key={group.platform}
              className={`overflow-hidden rounded-[1.25rem] ${
                dark ? "bg-(--lp-black-ink)/10" : "bg-(--lp-bg)"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : group.platform)}
                className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 rounded-[1.25rem] px-5 text-left text-[18px] font-semibold"
              >
                <span>
                  {group.platform}
                  <span className="ml-3 text-[15px] font-medium opacity-70">
                    {group.files.length} {group.files.length === 1 ? "file" : "files"}
                  </span>
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)"
                >
                  <Plus className="size-5" aria-hidden="true" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    className="grid gap-2 overflow-hidden px-3"
                  >
                    {group.files.map((file, i) => (
                      <li key={file.name} className={i === group.files.length - 1 ? "pb-3" : ""}>
                        <a
                          href={file.url}
                          className="lp-btn flex min-h-16 items-center gap-4 rounded-[1rem] bg-(--lp-ember) px-4 py-3 text-(--lp-ember-ink) hover:brightness-105"
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--lp-ember-ink)/10">
                            <Download className="size-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[17px] leading-tight font-semibold [overflow-wrap:anywhere]">
                              {file.name}
                            </span>
                            <span className="text-[15px] opacity-80">{file.sizeMb} MB</span>
                          </span>
                          <span className="rounded-full bg-(--lp-ember-ink)/10 px-3 py-1 text-[14px] font-semibold">
                            {fileKind(file.name)}
                          </span>
                        </a>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
