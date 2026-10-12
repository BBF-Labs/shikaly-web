/**
 * A short "Browser on OS" label for a session's `user_agent` (`GET /v1/me/sessions`). Deliberately
 * coarse — enough for someone to recognise their own devices, not a full UA parser. Order matters:
 * Edge and Opera also say "Chrome", and Chrome also says "Safari".
 */

const BROWSERS: [RegExp, string][] = [
  [/Edg(?:e|A|iOS)?\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
];

const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad|iPod/, "iOS"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];

/** Shown when the backend recorded no user agent at all. */
export const UNKNOWN_DEVICE_LABEL = "Unknown device";

function match(table: [RegExp, string][], userAgent: string): string | undefined {
  return table.find(([pattern]) => pattern.test(userAgent))?.[1];
}

/** "Chrome on macOS", "Safari on iOS", "Firefox" (OS unknown), or the raw agent's first word. */
export function userAgentLabel(userAgent: string | null | undefined): string {
  const agent = userAgent?.trim();
  if (!agent) return UNKNOWN_DEVICE_LABEL;
  const browser = match(BROWSERS, agent);
  const system = match(SYSTEMS, agent);
  if (browser && system) return `${browser} on ${system}`;
  if (browser) return browser;
  if (system) return `Browser on ${system}`;
  // An API client or CLI ("okhttp/4.12", "curl/8.4") — its own name is the best label there is.
  return agent.split(/[\s/]/)[0] || UNKNOWN_DEVICE_LABEL;
}
