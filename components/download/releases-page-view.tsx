import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { LP_BUTTON_DARK } from "@/components/landing/home/button-styles";
import { PublicPageShell } from "@/components/layout";
import { ButtonLink } from "@/components/ui/button";
import { DESKTOP_PLATFORMS, parseReleaseNotes, ROUTES, type IDesktopRelease } from "@/lib";

import { EarlierRelease, FeaturedRelease, type ReleaseCardData } from "./release-card";

export interface ReleasesPageViewProps {
  releases: IDesktopRelease[];
}

const PLATFORM_LABELS = Object.fromEntries(DESKTOP_PLATFORMS.map((platform) => [platform.id, platform.label]));

function formatDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
}

function toCard(release: IDesktopRelease, isLatest: boolean): ReleaseCardData {
  const groups = new Map<string, ReleaseCardData["groups"][number]["files"]>();
  for (const file of release.files) {
    const label = file.platform ? PLATFORM_LABELS[file.platform] : "Other files";
    groups.set(label, [...(groups.get(label) ?? []), file]);
  }
  return {
    version: release.version,
    dateLabel: formatDate(release.publishedAt),
    isLatest,
    isPrerelease: release.isPrerelease,
    blocks: release.notes ? parseReleaseNotes(release.notes) : [],
    groups: [...groups.entries()].map(([platform, files]) => ({ platform, files })),
  };
}

export function ReleasesPageView({ releases }: ReleasesPageViewProps) {
  const [latest, ...earlier] = releases;

  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="green"
          scene="releases"
          title="What's new"
          intro="Every version of the desktop app, with what changed and the download for each computer."
        >
          {latest && (
            <p className="inline-flex flex-wrap items-center gap-2 text-[18px]">
              <span className="rounded-full bg-(--lp-black) px-4 py-2 font-medium text-(--lp-black-ink)">
                {releases.length} {releases.length === 1 ? "release" : "releases"}
              </span>
              <span className="rounded-full bg-(--lp-ember) px-4 py-2 font-medium text-(--lp-ember-ink)">
                Latest {latest.version}
              </span>
            </p>
          )}
        </ChapterHero>

        {!latest ? (
          <section className="p-2 pt-0">
            <div className="rounded-[1.25rem] bg-(--lp-surface) p-6 lg:p-8">
              <p className="text-[18px]">We couldn&apos;t load the releases just now. Please try again in a moment.</p>
              <ButtonLink href={ROUTES.DOWNLOAD} variant="default" className={`${LP_BUTTON_DARK} mt-5`}>
                Back to downloads
              </ButtonLink>
            </div>
          </section>
        ) : (
          <>
            <FeaturedRelease release={toCard(latest, true)} />
            {earlier.length > 0 && (
              <section className="p-2 pt-0">
                <h2 data-reveal="0" className="lp-head px-4 py-8 text-[clamp(2rem,4vw,3.5rem)]">
                  Earlier versions
                </h2>
                <ul className="grid gap-2">
                  {earlier.map((release) => (
                    <EarlierRelease key={release.tag} release={toCard(release, false)} />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>
    </PublicPageShell>
  );
}
