import { expect, test } from "@playwright/test";
import { readFileSync, readdirSync, type Dirent } from "fs";
import { join, relative, sep } from "path";

// Catches an internal `href` that points at a route with no page behind it —
// this codebase has real Link-rendered nav items and report shortcuts that
// 404 today (e.g. the sidebar's "Reports"/"Enforcement" items). Only checks
// literal string hrefs; a value built from a template literal or a variable
// can't be verified statically and is skipped. Plain Node/fs checks, no
// browser — see playwright.architecture.config.ts.
//
// A link to a page that's deliberately not built yet is declared at its own
// call site with a trailing `// *` comment on the same line — not a
// separate list to keep in sync elsewhere. Once the real page ships, delete
// the marker (or the whole line, if the href goes with it) and this test
// starts enforcing it like any other route.
//   { label: "GIS", href: "/gis", icon: Map }, // *

const ROOT = process.cwd();
const APP_DIR = join(ROOT, "app");
const SOURCE_DIRS = ["app", "components", "lib", "providers", "hooks"];

const HREF_PATTERN = /href\s*[:=]\s*"([^"]+)"/;
const DEAD_LINK_MARKER = /\/\/\s*\*/;
const SKIPPED_PREFIXES = ["http://", "https://", "mailto:", "tel:", "#"];

function read(file: string): string {
  return readFileSync(file, "utf8");
}

function rel(file: string): string {
  return relative(ROOT, file).split(sep).join("/");
}

function walk(dir: string): string[] {
  let files: string[] = [];
  let entries: Dirent[];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(walk(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

// Every `app/**/page.tsx` becomes a route; route-group segments (folders
// wrapped in parens, e.g. `(dashboard)`) are stripped since they don't
// appear in the URL. No dynamic ([id]-style) segments exist yet — if one is
// added, a literal href to it would (correctly) never match here.
function realRoutes(): Set<string> {
  const routes = new Set<string>();
  for (const file of walk(APP_DIR)) {
    if (!file.endsWith(`${sep}page.tsx`)) continue;
    const dir = relative(APP_DIR, join(file, ".."));
    const segments = dir
      .split(sep)
      .filter((segment) => segment && !/^\(.*\)$/.test(segment));
    routes.add(`/${segments.join("/")}`);
  }
  return routes;
}

function internalHrefs(): { file: string; line: number; href: string }[] {
  const found: { file: string; line: number; href: string }[] = [];
  for (const dir of SOURCE_DIRS) {
    for (const file of walk(join(ROOT, dir))) {
      const lines = read(file).split("\n");
      lines.forEach((line, index) => {
        const match = HREF_PATTERN.exec(line);
        if (!match) return;
        if (DEAD_LINK_MARKER.test(line)) return;

        const href = match[1];
        if (!href.startsWith("/")) return;
        if (SKIPPED_PREFIXES.some((prefix) => href.startsWith(prefix))) return;
        found.push({ file, line: index + 1, href: href.split(/[?#]/)[0] });
      });
    }
  }
  return found;
}

test("every literal internal href resolves to a real app/ route", () => {
  const routes = realRoutes();
  expect(routes.size).toBeGreaterThan(0);

  const offenders = internalHrefs().filter(({ href }) => !routes.has(href));

  expect(
    offenders.map(({ file, line, href }) => `${rel(file)}:${line} -> ${href}`),
  ).toEqual([]);
});
