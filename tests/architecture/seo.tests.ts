import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, readFileSync } from "fs";
import { join, relative, sep } from "path";

// Enforces .ai/rules/seo.md: every private route behind auth declares noindex,
// while public pages declare proper discoverable SEO metadata.

const ROOT = process.cwd();
const NOINDEX_PATTERN = /robots:\s*{\s*index:\s*false/;

function read(file: string): string {
  return readFileSync(file, "utf8");
}

function rel(file: string): string {
  return relative(ROOT, file).split(sep).join("/");
}

test("app/auth's layout declares noindex for every auth page if present", () => {
  const layout = join(ROOT, "app", "auth", "layout.tsx");
  if (!existsSync(layout)) return;
  expect(NOINDEX_PATTERN.test(read(layout))).toBe(true);
});

test("every app/(dashboard) route declares noindex in its page or its own layout if present", () => {
  const dashboardDir = join(ROOT, "app", "(dashboard)");
  if (!existsSync(dashboardDir)) return;
  const routeDirs = readdirSync(dashboardDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dashboardDir, entry.name))
    .filter((dir) => existsSync(join(dir, "page.tsx")));

  if (routeDirs.length === 0) return;

  const declaresNoindex = (file: string) => existsSync(file) && NOINDEX_PATTERN.test(read(file));
  const missing = routeDirs.filter(
    (dir) => !declaresNoindex(join(dir, "page.tsx")) && !declaresNoindex(join(dir, "layout.tsx")),
  );
  expect(missing.map(rel)).toEqual([]);
});

test("the public pay routes declare noindex in their layout", () => {
  const layout = join(ROOT, "app", "(public)", "layout.tsx");
  if (!existsSync(layout)) return;
  expect(NOINDEX_PATTERN.test(read(layout))).toBe(true);
});

test("root layout exports discoverable SEO metadata", () => {
  const layout = read(join(ROOT, "app", "layout.tsx"));
  expect(layout).toContain("title");
  expect(layout).toContain("description");
});
