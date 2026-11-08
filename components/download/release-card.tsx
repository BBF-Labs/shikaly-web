"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { TReleaseNoteBlock } from "@/lib";

import { ReleaseDownloads, type DownloadGroup } from "./release-downloads";

export interface ReleaseCardData {
  version: string;
  dateLabel: string;
  isLatest: boolean;
  isPrerelease: boolean;
  blocks: TReleaseNoteBlock[];
  groups: DownloadGroup[];
}

const TONES = [
  "bg-(--lp-green) text-(--lp-green-ink)",
  "bg-(--lp-ember) text-(--lp-ember-ink)",
  "bg-(--lp-mint) text-(--lp-mint-ink)",
  "bg-(--lp-black) text-(--lp-black-ink)",
];

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index} className="rounded-md bg-black/15 px-1.5 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return <a key={index} href={link[2]} className="font-medium underline decoration-2 underline-offset-4">{link[1]}</a>;
    }
    return part;
  });
}

interface NoteGroup {
  title: string;
  items: string[];
}

function organise(blocks: TReleaseNoteBlock[]) {
  const intro: string[] = [];
  const groups: NoteGroup[] = [];
  const extras: TReleaseNoteBlock[] = [];
  let current: NoteGroup | null = null;
  for (const block of blocks) {
    if (block.kind === "heading") {
      if (block.level >= 3) {
        current = { title: block.text, items: [] };
        groups.push(current);
      } else {
        current = null;
      }
    } else if (block.kind === "bullet") {
      if (!current) {
        current = { title: "Highlights", items: [] };
        groups.push(current);
      }
      current.items.push(block.text);
    } else if (block.kind === "text") {
      if (current) current.items.push(block.text);
      else intro.push(block.text);
    } else {
      extras.push(block);
    }
  }
  return { intro, groups, extras };
}

function Notes({ blocks }: { blocks: TReleaseNoteBlock[] }) {
  const { intro, groups, extras } = organise(blocks);
  return (
    <div className="grid min-w-0 gap-2">
      {intro.map((text) => (
        <p key={text} className="max-w-[64ch] px-1 pb-2 text-[18px] leading-relaxed">
          {inline(text)}
        </p>
      ))}
      {groups.length > 0 && (
        <ul className="grid items-start gap-2 sm:grid-cols-2">
          {groups.map((group, i) => (
            <li
              key={group.title}
              className={`flex min-w-0 flex-col gap-4 rounded-[1.25rem] p-5 lg:p-6 ${TONES[i % TONES.length]}`}
            >
              <p className="text-[24px] leading-tight font-semibold">{inline(group.title)}</p>
              <ul className="grid gap-2.5 text-[18px] leading-snug">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.5em] size-2 shrink-0 rounded-full bg-current opacity-70" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{inline(item)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      {extras.map((block, i) =>
        block.kind === "code" ? (
          <pre key={i} className="w-full overflow-x-auto rounded-[1.25rem] bg-(--lp-black) p-5 font-mono text-[15px] leading-6 text-(--lp-black-ink)">
            <code>{block.text}</code>
          </pre>
        ) : block.kind === "table" ? (
          <div key={i} className="w-full min-w-0 overflow-x-auto rounded-[1.25rem] bg-(--lp-bg)">
            <table className="w-full min-w-[34rem] border-collapse text-left text-[15px]">
              <thead className="bg-(--lp-raise)">
                <tr>
                  {block.headers.map((header, c) => (
                    <th key={c} scope="col" className="px-4 py-3 font-semibold" style={{ textAlign: block.alignments[c] ?? "left" }}>
                      {inline(header)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="odd:bg-(--lp-surface)/60">
                    {block.headers.map((_, c) => (
                      <td key={c} className="px-4 py-3 align-top" style={{ textAlign: block.alignments[c] ?? "left" }}>
                        {inline(row[c] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null,
      )}
    </div>
  );
}

function Badges({ release }: { release: ReleaseCardData }) {
  return (
    <>
      {release.isLatest && (
        <span className="rounded-full bg-(--lp-green) px-3 py-1 text-[15px] font-medium text-(--lp-green-ink)">Latest</span>
      )}
      {release.isPrerelease && (
        <span className="rounded-full bg-(--lp-ember) px-3 py-1 text-[15px] font-medium text-(--lp-ember-ink)">Pre-release</span>
      )}
    </>
  );
}

export function FeaturedRelease({ release }: { release: ReleaseCardData }) {
  return (
    <section className="grid gap-2 p-2 pt-0 lg:grid-cols-12">
      <div
        data-reveal="0"
        className="flex flex-col justify-between gap-10 rounded-[1.25rem] bg-(--lp-black) p-6 text-(--lp-black-ink) lg:col-span-5 lg:p-10"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badges release={release} />
          <span className="text-[18px] opacity-90">{release.dateLabel}</span>
        </div>
        <p className="lp-display text-[clamp(4.5rem,11vw,11rem)] tabular-nums">{release.version}</p>
        {release.groups.length > 0 && (
          <ReleaseDownloads groups={release.groups} variant="dark" />
        )}
      </div>
      <div data-reveal="1" className="min-w-0 lg:col-span-7">
        <Notes blocks={release.blocks} />
      </div>
    </section>
  );
}

export function EarlierRelease({ release }: { release: ReleaseCardData }) {
  const [open, setOpen] = useState(false);
  return (
    <li data-reveal="0" className="rounded-[1.25rem] bg-(--lp-surface)">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-20 w-full cursor-pointer flex-wrap items-center justify-between gap-4 p-5 text-left lg:px-8"
      >
        <span className="flex flex-wrap items-center gap-3">
          <span className="lp-head text-[clamp(1.75rem,3vw,3rem)] tabular-nums">{release.version}</span>
          <Badges release={release} />
        </span>
        <span className="flex items-center gap-4 text-[18px] text-(--lp-muted)">
          {release.dateLabel}
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="flex size-10 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)"
          >
            <Plus className="size-5" aria-hidden="true" />
          </motion.span>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-hidden"
          >
            <div className="grid gap-2 p-2 pt-0 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-8">
                <Notes blocks={release.blocks} />
              </div>
              <div className="rounded-[1.25rem] bg-(--lp-bg) p-5 lg:col-span-4">
                <ReleaseDownloads groups={release.groups} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
