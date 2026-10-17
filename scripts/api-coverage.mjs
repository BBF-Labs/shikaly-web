#!/usr/bin/env node
/**
 * Checks the web client's API calls against the backend's OpenAPI spec.
 *
 *   npm run api:coverage                 # spec from API_JSON_PATH (.env), else ../shikaly-backend/contracts/openapi/shikaly-api.json
 *   npm run api:coverage -- --spec <path>
 *
 * Reads every `Axios.<method>(X_ENDPOINTS.key, …)` call in `services/`, resolves the path from
 * `lib/api-endpoints.ts`, and reports:
 *   ✗ calls to a method + path the spec doesn't have
 *   ✗ query params a call sends that the endpoint doesn't document (from the `params` type)
 *   · calls it couldn't resolve to an endpoint constant
 *   · spec operations nothing calls yet (minus NOT_FOR_WEB)
 * Exits 1 when there's a ✗, so it can gate a spec update.
 */
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import ts from "typescript";

import { resolveSpecPath, ROOT } from "./api-spec-path.mjs";

const METHODS = ["get", "post", "put", "patch", "delete"];

/** Backend operations the web deliberately doesn't call, with why. */
const NOT_FOR_WEB = {
  "POST /v1/webhooks/payments/{}": "server-to-server payment provider callback",
  "POST /v1/ratepayer-assignments/{}/liability-shares": "deferred on the backend (501, MOD-04 §3)",
  "POST /v1/ratepayer-assignments/{}/arrears-transfers": "deferred on the backend (501, MOD-04 §3)",
};

/** NOT_FOR_WEB entries excluded from every check but not worth printing in the report each run. */
const SILENT_NOT_FOR_WEB = new Set(["POST /v1/webhooks/payments/{}"]);

/**
 * Query params the backend reads but the spec doesn't document (read outside a FormRequest, so
 * Scramble can't see them). Remove an entry once the backend documents it.
 */
const SPEC_GAPS = {
  "GET /v1/admin/users": ["search", "business_id", "branch_id"],
  "GET /v1/admin/role-bindings": ["business_id", "branch_id"],
  "GET /v1/products": ["search", "category", "per_page", "page"],
  "GET /v1/inventory/stock": ["branch_id", "per_page", "page"],
  "GET /v1/inventory/batches": ["branch_id", "per_page", "page"],
  "GET /v1/sync/deltas": ["checkpoint", "limit", "device_id", "business_id"],
  "GET /v1/sync/manifest": ["device_id", "business_id"],
  "GET /v1/audit/logs": ["actor_user_id", "action", "target_type", "from_date", "to_date", "per_page", "page", "business_id"],
  "GET /v1/audit/export": ["from_date", "to_date", "business_id"],
  "GET /v1/stock/locations": ["branch_id", "active_only"],
  "GET /v1/stock/transfers": ["status", "branch_id"],
};

/**
 * Service calls planned on the backend roadmap but not yet formally emitted in the OpenAPI spec.
 */
const PLANNED_ENDPOINTS = {
  "POST /v1/auth/verify/send": "planned email/SMS verification code dispatch",
  "POST /v1/auth/verify": "planned email/SMS verification code confirmation",
  "PUT /v1/compliance/profile": "planned draft compliance profile save before document submission",
  "GET /v1/businesses/lookup": "planned public business code lookup for cashier till pairing",
};

const specPath = resolveSpecPath();

/** `/v1/x/{id}/y` and `/v1/x/{}/y` compare equal. */
const normalize = (path) => decodeURIComponent(path).replace(/\{[^}]*\}/g, "{}");

// --- spec -----------------------------------------------------------------
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const specOps = new Map();
for (const [path, item] of Object.entries(spec.paths ?? {})) {
  for (const method of METHODS) {
    const op = item[method];
    if (!op) continue;
    const query = [...(item.parameters ?? []), ...(op.parameters ?? [])]
      .filter((p) => p.in === "query")
      .map((p) => p.name);
    // Laravel's paginator always reads `page`; Scramble only documents it when a FormRequest does.
    if (query.includes("per_page") && !query.includes("page")) query.push("page");
    query.push(...(SPEC_GAPS[`${method.toUpperCase()} ${normalize(path)}`] ?? []));
    specOps.set(`${method.toUpperCase()} ${normalize(path)}`, { path, query: new Set(query) });
  }
}

// --- endpoint constants ---------------------------------------------------
// Node strips the TS types; function endpoints are called with "{}" for each path segment.
const endpointModule = await import(pathToFileURL(join(ROOT, "lib/api-endpoints.ts")).href);
const resolveEndpoint = (group, key) => {
  const value = endpointModule[group]?.[key];
  if (typeof value === "string") return normalize(value);
  if (typeof value === "function") return normalize(value(...Array(8).fill("{}")));
  return null;
};

// --- service calls --------------------------------------------------------
const configFile = ts.findConfigFile(ROOT, ts.sys.fileExists, "tsconfig.json");
const parsed = ts.getParsedCommandLineOfConfigFile(configFile, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
const serviceFiles = parsed.fileNames.filter((f) => relative(ROOT, f).replaceAll("\\", "/").startsWith("services/"));
const program = ts.createProgram(serviceFiles, parsed.options);
const checker = program.getTypeChecker();

/** `X_ENDPOINTS.key` or `X_ENDPOINTS.key(…)` → [group, key]. */
function endpointRef(node) {
  const target = ts.isCallExpression(node) ? node.expression : node;
  if (
    ts.isPropertyAccessExpression(target) &&
    ts.isIdentifier(target.expression) &&
    target.expression.text.endsWith("_ENDPOINTS")
  ) {
    return [target.expression.text, target.name.text];
  }
  return null;
}

/** Names of the query params a call sends, from the type of its `params` config; null when untyped. */
function queryParamNames(config) {
  if (!config || !ts.isObjectLiteralExpression(config)) return null;
  const prop = config.properties.find((p) => p.name && p.name.getText() === "params");
  if (!prop) return [];
  const node = ts.isShorthandPropertyAssignment(prop) ? prop.name : prop.initializer;
  const type = checker.getApparentType(checker.getTypeAtLocation(node));
  const names = type.getProperties().map((s) => s.getName());
  return names.length > 0 || checker.getIndexInfosOfType(type).length === 0 ? names : null;
}

const calls = [];
const unresolved = [];
for (const file of serviceFiles) {
  const source = program.getSourceFile(file);
  const visit = (node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "Axios" &&
      METHODS.includes(node.expression.name.text)
    ) {
      const method = node.expression.name.text;
      const where = `${relative(ROOT, file)}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
      const ref = node.arguments[0] && endpointRef(node.arguments[0]);
      const path = ref && resolveEndpoint(...ref);
      if (!path) {
        unresolved.push(`${method.toUpperCase()} ${node.arguments[0]?.getText() ?? "?"}  (${where})`);
      } else {
        const config = node.arguments[method === "get" || method === "delete" ? 1 : 2];
        calls.push({ key: `${method.toUpperCase()} ${path}`, where, params: queryParamNames(config) });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

// --- report ---------------------------------------------------------------
const missing = calls.filter((c) => !specOps.has(c.key) && !(c.key in PLANNED_ENDPOINTS));
const planned = calls.filter((c) => c.key in PLANNED_ENDPOINTS);
const badParams = calls.flatMap((c) => {
  const op = specOps.get(c.key);
  if (!op || !c.params) return [];
  const unknown = c.params.filter((name) => !op.query.has(name));
  return unknown.length
    ? [`${c.key}  sends ${unknown.join(", ")}; accepts ${[...op.query].join(", ") || "none"}  (${c.where})`]
    : [];
});
const called = new Set(calls.map((c) => c.key));
const unused = new Map();
for (const key of specOps.keys()) {
  if (called.has(key) || key in NOT_FOR_WEB) continue;
  const resource = key.split(" ")[1].split("/")[2] ?? "";
  unused.set(resource, [...(unused.get(resource) ?? []), key]);
}

const section = (mark, title, lines) => {
  if (!lines.length) return;
  console.log(`\n${mark} ${title} (${lines.length})`);
  for (const line of lines) console.log(`    ${line}`);
};

console.log(`Spec: ${specPath} — ${specOps.size} operations`);
console.log(`Web:  ${calls.length} calls to ${called.size} operations in services/`);
section("✗", "Calls to endpoints not in the spec", missing.map((c) => `${c.key}  (${c.where})`));
section("·", "Planned client endpoints pending backend roadmap", [...new Set(planned.map((c) => `${c.key}  — ${PLANNED_ENDPOINTS[c.key]} (${c.where})`))]);
section("✗", "Query params the endpoint doesn't document", badParams);
section("·", "Calls not resolved to an endpoint constant", unresolved);
section(
  "·",
  "Not for the web client",
  Object.entries(NOT_FOR_WEB)
    .filter(([key]) => specOps.has(key) && !SILENT_NOT_FOR_WEB.has(key))
    .map(([key, why]) => `${key}  — ${why}`),
);
section(
  "·",
  "Spec operations not called yet",
  [...unused].sort().flatMap(([, keys]) => keys),
);

const failed = missing.length + badParams.length;
console.log(failed ? `\n${failed} problem(s).` : "\nNo problems.");
process.exit(failed ? 1 : 0);
