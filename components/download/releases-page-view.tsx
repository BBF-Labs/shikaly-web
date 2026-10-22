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
          <div className="mx-auto max-w-4xl px-6 lg:px-12">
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
                  <li key={release.tag} className="rounded-[1.75rem] bg-white p-6 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-8">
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
                      <div className="mt-4 flex flex-col gap-1.5 text-[#2f332f]">
                        {parseReleaseNotes(release.notes).map((line, lineIndex) =>
                          line.kind === "heading" ? (
                            <p key={lineIndex} className="mt-2 font-extrabold text-[#141514]">
                              {line.text}
                            </p>
                          ) : line.kind === "bullet" ? (
                            <p key={lineIndex} className="pl-4 before:-ml-4 before:mr-2 before:text-[#EA580C] before:content-['•']">
                              {line.text}
                            </p>
                          ) : (
                            <p key={lineIndex}>{line.text}</p>
                          ),
                        )}
                      </div>
                    )}

                    {release.files.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-3">
                        {release.files.map((file) => (
                          <li key={file.name}>
                            <ButtonLink href={file.url} variant="outline" size="sm">
                              <Download aria-hidden="true" />
                              <span>
                                {file.platform ? PLATFORM_LABELS[file.platform] : file.name} · {file.sizeMb} MB
                              </span>
                            </ButtonLink>
                          </li>
                        ))}
                      </ul>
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
