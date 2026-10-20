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

/** How long the server keeps the release list before asking GitHub again. */
const RELEASE_REVALIDATE_SECONDS = 600;

export const DESKTOP_RELEASES_REPO = "BBF-Labs/shikaly-desktop-releases";
export const DESKTOP_RELEASES_URL = `https://github.com/${DESKTOP_RELEASES_REPO}/releases/latest`;

interface IGithubAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

export interface IDesktopRelease {
  version: string;
  publishedAt: string | null;
  assets: Partial<Record<TDesktopPlatform, { url: string; sizeMb: number }>>;
}

/** Reads the newest published desktop release and matches its files to each platform. */
export async function fetchLatestDesktopRelease(): Promise<IDesktopRelease> {
  const res = await fetch(`https://api.github.com/repos/${DESKTOP_RELEASES_REPO}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
    next: { revalidate: RELEASE_REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`The release list could not be loaded (${res.status}).`);
  const data = (await res.json()) as { tag_name?: string; published_at?: string | null; assets?: IGithubAsset[] };
  const assets: IDesktopRelease["assets"] = {};
  for (const platform of DESKTOP_PLATFORMS) {
    const match = data.assets?.find((asset) => platform.assetPattern.test(asset.name));
    if (match) assets[platform.id] = { url: match.browser_download_url, sizeMb: Math.round(match.size / 1_048_576) };
  }
  return { version: (data.tag_name ?? "").replace(/^v/, ""), publishedAt: data.published_at ?? null, assets };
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
