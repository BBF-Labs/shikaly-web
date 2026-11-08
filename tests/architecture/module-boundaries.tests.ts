import { expect, test } from "@playwright/test";
import { existsSync, readdirSync, readFileSync, statSync, type Dirent } from "fs";
import { join, relative, sep } from "path";

// Enforces the boundary rules in .ai/rules/architecture.md, data-fetching.md,
// naming.md, and state-and-storage.md by scanning the file tree and its
// imports, the same role tests/Architecture/ModuleBoundaryTest.php plays on
// the backend. Plain Node/fs checks, no browser — see playwright.architecture.config.ts.

const ROOT = process.cwd();
const SOURCE_DIRS = [
  "app",
  "components",
  "hooks",
  "interface",
  "lib",
  "providers",
  "services",
  "utils",
];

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

function sourceFiles(): string[] {
  return SOURCE_DIRS.flatMap((dir) => walk(join(ROOT, dir)));
}

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function read(file: string): string {
  return stripComments(readFileSync(file, "utf8"));
}

function rel(file: string): string {
  return relative(ROOT, file).split(sep).join("/");
}

// Next.js route files are the only thing allowed under app/ (.ai/rules/architecture.md,
// "`app/` holds pure route files only"). A route's data and writes live in its page.tsx, never in a
// helper file beside it.
const ROUTE_FILE_NAMES = new Set([
  "page.tsx",
  "layout.tsx",
  "loading.tsx",
  "error.tsx",
  "global-error.tsx",
  "not-found.tsx",
  "template.tsx",
  "default.tsx",
  "route.ts",
  "robots.ts",
  "sitemap.ts",
  "manifest.ts",
  "opengraph-image.tsx",
  "twitter-image.tsx",
  "icon.tsx",
  "apple-icon.tsx",
]);

test("app/ contains only Next.js route files", () => {
  const offenders = walk(join(ROOT, "app"))
    .filter((file) => !ROUTE_FILE_NAMES.has(file.split(sep).pop() ?? ""))
    .map(rel);
  expect(offenders).toEqual([]);
});

// Components are pure, with no exceptions (.ai/rules/architecture.md, "Components are pure by
// default"): nothing under components/ fetches, writes, reads the global stores or navigates. The
// route's page.tsx owns all of that and passes data and callbacks down as props, so every read and
// write on a route traces back to one file. There is deliberately no allowlist.
const IMPURE_CALLS: { rule: string; pattern: RegExp }[] = [
  { rule: "calls a query hook", pattern: /\buse\w*Query\s*\(/ },
  { rule: "calls a mutation hook", pattern: /\buse\w*Mutation\s*\(/ },
  // Route action hooks (`hooks/use-<area>-actions.ts`) bundle a route's mutations.
  { rule: "calls a route action hook", pattern: /\buse\w+Actions\s*\(/ },
  { rule: "reads the auth or scope store", pattern: /\buse(Auth|Scope)Store\s*\(/ },
  { rule: "touches the query cache", pattern: /\buseQueryClient\s*\(/ },
  { rule: "decides navigation", pattern: /\buseRouter\s*\(/ },
];

for (const { rule, pattern } of IMPURE_CALLS) {
  test(`no component ${rule}`, () => {
    const offenders = walk(join(ROOT, "components"))
      .filter((file) => pattern.test(read(file)))
      .map(rel)
      .sort();
    expect(offenders).toEqual([]);
  });
}

// URL-backed table filters are controlled `columnFilters` from `useTableUrlState`; a hand-written
// `setFilterValue` sync effect misses filters restored from the URL on reload.
test("tables filter through useTableUrlState, not setFilterValue", () => {
  const offenders = walk(join(ROOT, "components"))
    .filter((file) => /\.setFilterValue\s*\(/.test(read(file)))
    .map(rel);
  expect(offenders).toEqual([]);
});

test("components/ don't import services/ directly", () => {
  const offenders = walk(join(ROOT, "components")).filter((file) =>
    /from\s+["'][^"']*\/services\//.test(read(file)),
  );
  expect(offenders.map(rel)).toEqual([]);
});

test("hooks/ and services/ have no subfolders", () => {
  const subfolders = (dir: string) =>
    readdirSync(join(ROOT, dir), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

  expect(subfolders("hooks")).toEqual([]);
  expect(subfolders("services")).toEqual([]);
});

test("lib/ has no subfolders", () => {
  const subfolders = readdirSync(join(ROOT, "lib"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  expect(subfolders).toEqual([]);
});

test("components/dashboard/ has no per-page subfolders", () => {
  const dashboardDir = join(ROOT, "components", "dashboard");
  if (!existsSync(dashboardDir)) return;
  const subfolders = readdirSync(dashboardDir, {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  expect(subfolders).toEqual([]);
});

test("components/ui/ has no barrel file", () => {
  const entries = readdirSync(join(ROOT, "components", "ui"));
  expect(entries).not.toContain("index.ts");
  expect(entries).not.toContain("index.tsx");
});

test("only one file creates an HTTP client instance", () => {
  const creators = sourceFiles().filter((file) =>
    /\baxios\.create\s*\(/.test(read(file)),
  );
  expect(creators.map(rel)).toEqual(["utils/axios.ts"]);
});

test("only the config module reads NEXT_PUBLIC_ env vars directly", () => {
  const offenders = sourceFiles().filter((file) => {
    if (rel(file) === "utils/config.ts") return false;
    return /process\.env\.NEXT_PUBLIC_/.test(read(file));
  });
  expect(offenders.map(rel)).toEqual([]);
});

test("only the storage helper touches window storage directly", () => {
  const offenders = sourceFiles().filter((file) => {
    if (rel(file) === "lib/local-storage.ts") return false;
    return /\b(localStorage|sessionStorage)\s*\./.test(read(file));
  });
  expect(offenders.map(rel)).toEqual([]);
});

test("every hooks/ file exports a use<Verb> and calls a hook internally", () => {
  const files = readdirSync(join(ROOT, "hooks")).filter((f) => /\.tsx?$/.test(f));
  const offenders: string[] = [];

  for (const file of files) {
    const src = read(join(ROOT, "hooks", file));
    const exportsHook = /export\s+function\s+use[A-Z]/.test(src);
    const bodyOnly = src
      .split("\n")
      .filter((line) => !/^\s*export\s+function\s+use[A-Z]/.test(line))
      .join("\n");
    const callsAHook = /\buse[A-Z]\w*\s*\(/.test(bodyOnly);

    if (!exportsHook || !callsAHook) {
      offenders.push(file);
    }
  }

  expect(offenders).toEqual([]);
});

// One import style (.ai/rules/naming.md, "Imports"). `cn` comes from `@/lib/utils` — the `cn`
// package is re-exported there once, so the class-merging library can change in one place — never
// from the package itself. shadcn's generator emits `from "cn"` in `components/ui/`; rewrite it
// when a generated file lands.
test('cn is imported from "@/lib/utils", never from the "cn" package', () => {
  const offenders = sourceFiles().filter((file) => {
    if (rel(file) === "lib/utils.ts") return false;
    return /from\s+["']cn["']/.test(read(file));
  });
  expect(offenders.map(rel)).toEqual([]);
});

// A folder with an `index.ts` barrel is imported through the barrel from outside the folder, never
// by deep path to a module the barrel already re-exports — so there is one path per export and a
// module can move inside its folder without touching its importers. Files inside the folder keep
// importing their siblings directly (a file importing its own barrel is a cycle). A module the
// barrel doesn't re-export (`components/tables/columns/*`, `lib/utils`, `lib/status-variant`, ...)
// is still imported by its own path.
const BARRELS = [
  { alias: "@/lib", dir: "lib" },
  { alias: "@/interface", dir: "interface" },
  { alias: "@/components/loader", dir: "components/loader" },
  { alias: "@/components/layout", dir: "components/layout" },
];

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

// The modules a barrel re-exports, as paths relative to its folder — read from its `from "./x"`
// (or `from "@/<alias>/x"`) lines. A re-exported sub-folder with its own barrel is not a module.
function barrelModules({ alias, dir }: { alias: string; dir: string }): string[] {
  const indexFile = ["index.ts", "index.tsx"]
    .map((name) => join(ROOT, dir, name))
    .find((file) => existsSync(file));
  if (!indexFile) return [];
  const modules = new Set<string>();
  for (const match of read(indexFile).matchAll(/from\s+["']([^"']+)["']/g)) {
    const specifier = match[1];
    if (specifier.startsWith("./")) modules.add(specifier.slice(2));
    else if (specifier.startsWith(`${alias}/`)) modules.add(specifier.slice(alias.length + 1));
  }
  return [...modules].filter((module) => !isDirectory(join(ROOT, dir, module)));
}

for (const barrel of BARRELS) {
  test(`${barrel.alias} modules are imported through the barrel from outside ${barrel.dir}/`, () => {
    if (!existsSync(join(ROOT, barrel.dir))) return;
    const modules = new Set(barrelModules(barrel));
    if (modules.size === 0) return;

    const offenders: string[] = [];
    for (const file of sourceFiles()) {
      if (rel(file).startsWith(`${barrel.dir}/`)) continue;
      for (const match of read(file).matchAll(/(?:from\s+|import\(\s*)["']([^"']+)["']/g)) {
        const specifier = match[1];
        if (!specifier.startsWith(`${barrel.alias}/`)) continue;
        if (modules.has(specifier.slice(barrel.alias.length + 1))) {
          offenders.push(`${rel(file)} -> ${specifier}`);
        }
      }
    }
    expect(offenders.sort()).toEqual([]);
  });
}

// `mock/` holds the fixtures of the dashboards that still render mock data (`/executive`, `/reports`,
// `/communications`);
// everything real — the sidebar's route list, the header's scope options — lives outside it. Only those pages import it (plus tests, which this scan doesn't cover). Remove a page
// from this list when it moves to real data; a new mock-backed page is added here on purpose.
const MOCK_BACKED_PAGES = [
  "app/(dashboard)/communications/page.tsx",
];

test("only mock-backed pages import @/mock", () => {
  const offenders = sourceFiles().filter((file) => {
    if (MOCK_BACKED_PAGES.includes(rel(file))) return false;
    return /from\s+["']@\/mock(\/[^"']*)?["']/.test(read(file));
  });
  expect(offenders.map(rel)).toEqual([]);
});
