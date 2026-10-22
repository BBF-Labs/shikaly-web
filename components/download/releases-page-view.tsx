import type { ReactNode } from "react";
import { Download } from "lucide-react";

import { PageHero } from "@/components/landing";
import { PublicPageShell } from "@/components/layout";
import { ButtonLink } from "@/components/ui/button";
import { DESKTOP_PLATFORMS, parseReleaseNotes, ROUTES, type IDesktopRelease } from "@/lib";

export interface ReleasesPageViewProps {
  releases: IDesktopRelease[];
}

const PLATFORM_LABELS = Object.fromEntries(DESKTOP_PLATFORMS.map((platform) => [platform.id, platform.label]));

function formatDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
}

function groupFilesByPlatform(release: IDesktopRelease): Array<[string, IDesktopRelease["files"]]> {
  const groups = new Map<string, IDesktopRelease["files"]>();
  for (const file of release.files) {
    const label = file.platform ? PLATFORM_LABELS[file.platform] : "Other files";
    groups.set(label, [...(groups.get(label) ?? []), file]);
  }
  return [...groups.entries()];
}

function formatInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-extrabold text-[#141514]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index} className="rounded bg-[#F1ECE4] px-1.5 py-0.5 font-mono text-[0.9em] text-[#0F5132]">{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return <a key={index} href={link[2]} className="font-bold text-[#0F5132] underline decoration-[#EA580C]/50 underline-offset-4 hover:text-[#EA580C]">{link[1]}</a>;
    }
    return part;
  });
}

export function ReleasesPageView({ releases }: ReleasesPageViewProps) {
  return (
    <PublicPageShell>
      <main>
        <PageHero
          eyebrow="Releases"
          title={
            <>
              What&apos;s new in <span className="text-[#EA580C]">Shikaly.</span>
            </>
          }
          intro="Every version of the desktop app, with what changed and the download for each computer."
        />

        <section className="bg-[#FAF7F2] py-12 sm:py-16">
          <div className="mx-auto w-full max-w-7xl px-6 lg:px-12">
            {releases.length === 0 ? (
              <div className="rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-8">
                <p className="text-[#555655]">We couldn&apos;t load the releases just now. Please try again in a moment.</p>
                <ButtonLink href={ROUTES.DOWNLOAD} variant="forest" size="lg" className="mt-5">
                  Back to downloads
                </ButtonLink>
              </div>
            ) : (
              <ol className="flex flex-col gap-6">
                {releases.map((release, index) => (
                  <li key={release.tag} className="block w-full min-w-0 overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h2 className="text-2xl font-extrabold tracking-tight text-[#141514]">Version {release.version}</h2>
                      <p className="text-sm text-[#555655]">
                        {index === 0 && (
                          <span className="mr-2 rounded-full bg-[#0F5132]/10 px-2.5 py-0.5 text-xs font-bold text-[#0F5132]">Latest</span>
                        )}
                        {release.isPrerelease && (
                          <span className="mr-2 rounded-full bg-[#EA580C]/10 px-2.5 py-0.5 text-xs font-bold text-[#C2410C]">Pre-release</span>
                        )}
                        {formatDate(release.publishedAt)}
                      </p>
                    </div>

                    {release.notes && (
                      <div className="relative left-1/2 mt-6 block w-[calc(100%+3rem)] min-w-0 -translate-x-1/2 border-y border-[#E8E0D5] py-6 text-[0.98rem] leading-7 text-[#2f332f] sm:w-[calc(100%+4rem)]">
                        <div className="mx-auto block w-full max-w-none px-6 sm:px-8">
                          {parseReleaseNotes(release.notes).map((block, blockIndex) =>
                            block.kind === "heading" ? (
                              <h3 key={blockIndex} className={`font-extrabold tracking-tight text-[#141514] ${block.level <= 2 ? "mt-2 text-lg" : "text-base"}`}>
                                {formatInlineMarkdown(block.text)}
                              </h3>
                            ) : block.kind === "bullet" ? (
                              <div key={blockIndex} className="flex gap-3 pl-1">
                                <span aria-hidden="true" className="mt-3 size-1.5 shrink-0 rounded-full bg-[#EA580C]" />
                                <p>{formatInlineMarkdown(block.text)}</p>
                              </div>
                            ) : block.kind === "code" ? (
                              <pre key={blockIndex} className="w-full overflow-x-auto rounded-xl bg-[#141514] p-4 font-mono text-sm leading-6 text-[#F8F5EF]">
                                <code>{block.text}</code>
                              </pre>
                            ) : block.kind === "table" ? (
                              <div key={blockIndex} className="mt-3 block w-full min-w-0 overflow-x-auto rounded-xl border border-[#E8E0D5]">
                                <table className="w-full min-w-[34rem] table-fixed border-collapse text-left text-sm">
                                  <thead className="bg-[#F7F3ED] text-xs uppercase tracking-[0.08em] text-[#555655]">
                                    <tr>
                                      {block.headers.map((header, cellIndex) => (
                                        <th
                                          key={cellIndex}
                                          scope="col"
                                          className="border-b border-[#E8E0D5] px-4 py-3 font-extrabold"
                                          style={{ textAlign: block.alignments[cellIndex] ?? "left" }}
                                        >
                                          {formatInlineMarkdown(header)}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {block.rows.map((row, rowIndex) => (
                                      <tr key={rowIndex} className="border-b border-[#EEE8DF] last:border-b-0">
                                        {block.headers.map((_, cellIndex) => (
                                          <td
                                            key={cellIndex}
                                            className="px-4 py-3 align-top"
                                            style={{ textAlign: block.alignments[cellIndex] ?? "left" }}
                                          >
                                            {formatInlineMarkdown(row[cellIndex] ?? "")}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <p key={blockIndex}>{formatInlineMarkdown(block.text)}</p>
                            ),
                          )}
                        </div>
                      </div>
                    )}

                    {release.files.length > 0 && (
                      <div className="mt-6 flex flex-col gap-3">
                        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#77766F]">Downloads by platform</p>
                        {groupFilesByPlatform(release).map(([platform, files], groupIndex) => (
                          <details key={platform} open={groupIndex === 0} className="group rounded-xl border border-[#E8E0D5] bg-[#FCFAF7]">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 font-extrabold text-[#141514] marker:hidden transition-colors hover:bg-[#F7F3ED] [&::-webkit-details-marker]:hidden">
                              <span>{platform}</span>
                              <span aria-hidden="true" className="text-lg leading-none text-[#0F5132] transition-transform group-open:rotate-45">+</span>
                            </summary>
                            <ul className="flex flex-wrap gap-3 border-t border-[#E8E0D5] px-4 py-4">
                              {files.map((file) => (
                                <li key={file.name}>
                                  <ButtonLink href={file.url} variant="outline" size="sm">
                                    <Download aria-hidden="true" />
                                    <span>{file.name} · {file.sizeMb} MB</span>
                                  </ButtonLink>
                                </li>
                              ))}
                            </ul>
                          </details>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
