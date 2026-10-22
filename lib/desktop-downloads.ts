export type TDesktopPlatform = "windows" | "mac-arm64" | "mac-x64" | "linux-appimage" | "linux-deb";

export type TDetectedOs = "windows" | "mac" | "linux" | "mobile" | "unknown";

export interface IDesktopPlatform {
  id: TDesktopPlatform;
  os: Exclude<TDetectedOs, "mobile" | "unknown">;
  label: string;
  detail: string;
  /** Matches the release asset electron-builder publishes for this platform. */
  assetPattern: RegExp;
}

export const DESKTOP_PLATFORMS: IDesktopPlatform[] = [
  { id: "windows", os: "windows", label: "Windows", detail: "Windows 10 and 11 · 64-bit installer", assetPattern: /\.exe$/i },
  { id: "mac-arm64", os: "mac", label: "macOS (Apple silicon)", detail: "M1, M2, M3 and newer Macs", assetPattern: /arm64\.dmg$/i },
  { id: "mac-x64", os: "mac", label: "macOS (Intel)", detail: "Macs made before late 2020", assetPattern: /x64\.dmg$/i },
  { id: "linux-appimage", os: "linux", label: "Linux (AppImage)", detail: "Runs on most distributions, no install", assetPattern: /\.AppImage$/i },
  { id: "linux-deb", os: "linux", label: "Linux (.deb)", detail: "Ubuntu, Debian and Mint", assetPattern: /\.deb$/i },
];

/** How long the server keeps the release list before asking again. */
const RELEASE_REVALIDATE_SECONDS = 600;

export const DESKTOP_RELEASES_REPO = "BBF-Labs/shikaly-desktop-releases";
const RELEASES_API = `https://api.github.com/repos/${DESKTOP_RELEASES_REPO}/releases`;

interface IGithubAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

interface IGithubRelease {
  tag_name?: string;
  name?: string | null;
  body?: string | null;
  published_at?: string | null;
  prerelease?: boolean;
  draft?: boolean;
  assets?: IGithubAsset[];
}

export interface IDesktopFile {
  name: string;
  /** Always a link on this site; the file is passed through the server, never linked from its host. */
  url: string;
  sizeMb: number;
  platform: TDesktopPlatform | null;
}

export interface IDesktopRelease {
  version: string;
  tag: string;
  title: string;
  notes: string;
  publishedAt: string | null;
  isPrerelease: boolean;
  files: IDesktopFile[];
  assets: Partial<Record<TDesktopPlatform, { url: string; sizeMb: number }>>;
}

export const DESKTOP_RELEASES_PAGE = "/download/releases";

/** The site link a file is downloaded from. */
export function desktopFileUrl(tag: string, fileName: string): string {
  return `/download/files/${encodeURIComponent(tag)}/${encodeURIComponent(fileName)}`;
}

function toRelease(raw: IGithubRelease): IDesktopRelease {
  const tag = raw.tag_name ?? "";
  const files: IDesktopFile[] = (raw.assets ?? [])
    // Update metadata and checksums are for the app's updater, not for people.
    .filter((asset) => !/\.(yml|yaml|blockmap|json)$/i.test(asset.name))
    .map((asset) => ({
      name: asset.name,
      url: desktopFileUrl(tag, asset.name),
      sizeMb: Math.round(asset.size / 1_048_576),
      platform: DESKTOP_PLATFORMS.find((platform) => platform.assetPattern.test(asset.name))?.id ?? null,
    }));
  const assets: IDesktopRelease["assets"] = {};
  for (const file of files) {
    if (file.platform && !assets[file.platform]) assets[file.platform] = { url: file.url, sizeMb: file.sizeMb };
  }
  return {
    version: tag.replace(/^v/, ""),
    tag,
    title: raw.name?.trim() || `Shikaly ${tag.replace(/^v/, "")}`,
    notes: (raw.body ?? "").trim(),
    publishedAt: raw.published_at ?? null,
    isPrerelease: raw.prerelease === true,
    files,
    assets,
  };
}

async function githubJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: RELEASE_REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`The release list could not be loaded (${res.status}).`);
  return (await res.json()) as T;
}

/** Reads the newest published desktop release. */
export async function fetchLatestDesktopRelease(): Promise<IDesktopRelease> {
  return toRelease(await githubJson<IGithubRelease>(`${RELEASES_API}/latest`));
}

/** Reads every published desktop release, newest first. */
export async function fetchDesktopReleases(): Promise<IDesktopRelease[]> {
  const raw = await githubJson<IGithubRelease[]>(`${RELEASES_API}?per_page=30`);
  return raw.filter((release) => !release.draft).map(toRelease);
}

/** Finds one published file of one release, for the download pass-through. */
export async function findDesktopFile(tag: string, fileName: string): Promise<{ sourceUrl: string; sizeBytes: number } | null> {
  const raw = await githubJson<IGithubRelease>(`${RELEASES_API}/tags/${encodeURIComponent(tag)}`);
  const asset = raw.assets?.find((candidate) => candidate.name === fileName);
  return asset ? { sourceUrl: asset.browser_download_url, sizeBytes: asset.size } : null;
}

/** Splits release notes into headings, bullets and paragraphs for display. */
export function parseReleaseNotes(notes: string): Array<{ kind: "heading" | "bullet" | "text"; text: string }> {
  return notes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (/^#{1,6}\s/.test(line)) return { kind: "heading" as const, text: line.replace(/^#{1,6}\s+/, "") };
      if (/^[-*]\s/.test(line)) return { kind: "bullet" as const, text: line.replace(/^[-*]\s+/, "") };
      return { kind: "text" as const, text: line };
    });
}

interface INavigatorHints {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}

/** Best guess at the visitor's operating system from what the browser reports. */
export function detectOs({ userAgent, platform = "", maxTouchPoints = 0 }: INavigatorHints): TDetectedOs {
  const ua = userAgent.toLowerCase();
  if (/android|iphone|ipod|ipad/.test(ua)) return "mobile";
  // iPadOS reports itself as a Mac with a touch screen.
  if (/mac/.test(platform.toLowerCase()) && maxTouchPoints > 1) return "mobile";
  if (/win/.test(platform.toLowerCase()) || ua.includes("windows")) return "windows";
  if (/mac/.test(platform.toLowerCase()) || ua.includes("mac os")) return "mac";
  if (ua.includes("linux") || ua.includes("x11") || /cros/.test(ua)) return "linux";
  return "unknown";
}

/** Which download to put first for a visitor: the OS, and on a Mac the chip when the browser reveals it. */
export function recommendedPlatform(os: TDetectedOs, architecture: string | null): TDesktopPlatform | null {
  if (os === "windows") return "windows";
  if (os === "mac") return architecture === "x86" ? "mac-x64" : "mac-arm64";
  if (os === "linux") return "linux-appimage";
  return null;
}
