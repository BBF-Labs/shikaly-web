import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * The backend OpenAPI export the `api:*` scripts read: `--spec <path>` (from the shell's directory),
 * else API_JSON_PATH (loaded from .env by the npm scripts, relative to the repo root), else the
 * sibling backend checkout. Exits 2 when the file isn't there.
 */
export function resolveSpecPath(argv = process.argv.slice(2)) {
  const specFlag = argv.indexOf("--spec");
  const specPath =
    specFlag >= 0
      ? resolve(argv[specFlag + 1])
      : resolve(ROOT, process.env.API_JSON_PATH || "../shikaly-backend/contracts/openapi/shikaly-api.json");
  if (!existsSync(specPath)) {
    console.error(`Spec not found: ${specPath}\nSet API_JSON_PATH in .env or pass --spec <path>.`);
    process.exit(2);
  }
  return specPath;
}
