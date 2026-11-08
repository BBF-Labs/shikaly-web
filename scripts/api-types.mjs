#!/usr/bin/env node
/**
 * Writes types generated from the backend's OpenAPI spec into the `interface/<group>.interface.ts`
 * files that ask for them, between `// <api:types>` and `// </api:types>` — in this repo's interface
 * style: `IRevenueSource` for `RevenueSourceResource`, `IRegisterRevenueSourceRequest` for a request
 * body, `IListBillsParams` for an operation's query params, `T…` for a schema that isn't an object.
 *
 *   npm run api:types                    # spec from API_JSON_PATH (.env), else ../shikaly-backend/…
 *   npm run api:types -- --spec <path>
 *   npm run api:types -- --check         # exit 1 if a marked region is out of date
 *
 * `// <api:types>` fills the region with every type the group owns that the file doesn't declare
 * by hand; `// <api:types IBill IObligation>` with just those names. Files without markers are left
 * alone. Regenerate after pulling a backend spec change.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import openapiTS, { astToString } from "openapi-typescript";
import ts from "typescript";

import { resolveSpecPath, ROOT } from "./api-spec-path.mjs";

const INTERFACE_DIR = join(ROOT, "interface");
const METHODS = ["get", "post", "put", "patch", "delete"];

/**
 * Which `interface/` group an operation belongs to, by its operationId's `module.resource` (the
 * same split as `services/`). Anything not listed falls back to `MODULE_GROUPS`, and a module that
 * isn't there either (new on the backend) becomes a group of its own name.
 */
const RESOURCE_GROUPS = {
  "audit.audit": "audit",
  "audit.accreditation-applications": "citizen",
  "audit.citizen": "citizen",
  "audit.public": "citizen",
  "cases.citizen": "citizen",
  "identity.auth": "auth",
  "identity.me": "auth",
  "identity.citizens": "citizen",
  "identity.devices": "account-security",
  "identity.mfa": "account-security",
  "identity.passkeys": "account-security",
  "identity.permissions": "iam-admin",
  "identity.role-bindings": "iam-admin",
  "identity.roles": "iam-admin",
  "identity.users": "iam-admin",
  "registry.classification-rules": "classifications",
  "registry.classifications": "classifications",
  "registry.phone-link-requests": "ratepayers",
  "registry.property-enumerations": "property-enumerations",
  "registry.ratepayer-assignments": "revenue-sources",
  "registry.ratepayers": "ratepayers",
  "registry.revenue-source-reclassifications": "revenue-sources",
  "registry.revenue-sources": "revenue-sources",
  "registry.verifications": "verifications",
};
const MODULE_GROUPS = {
  audit: "documents",
  billing: "billing",
  "cart-sessions": "cart-session",
  cases: "cases",
  "contact-requests": "contact",
  field: "field",
  finance: "finance",
  gis: "gis",
  identity: "auth",
  pay: "pay-link",
  payments: "payments",
  registry: "properties",
  reporting: "reports",
  revenue: "billing",
  tenancy: "tenancy",
};
/** Schemas no operation references. */
const FALLBACK_GROUP = "common";

const groupForOperation = (operationId) => {
  const [moduleName, resource] = operationId.split(".");
  return RESOURCE_GROUPS[`${moduleName}.${resource}`] ?? MODULE_GROUPS[moduleName] ?? moduleName;
};

const pascal = (value) =>
  value
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");

/** `ratepayer-assignments` → `ratepayer-assignment`, `properties` → `property`. */
const singular = (segment) =>
  segment.replace(/ies$/, "y").replace(/(ss|us)es$/, "$1").replace(/([^s])s$/, "$1");

const VERBS = { index: "List", show: "Show", store: "Store", update: "Update", destroy: "Delete" };
/**
 * `billing.bills.index` → `IListBillsParams`; `registry.ratepayer-assignments.show` →
 * `IShowRatepayerAssignmentParams`; `registry.revenue-sources.reclassifications.index` →
 * `IListRevenueSourceReclassificationsParams`. Parents are singular; the last resource is plural only
 * for a list.
 */
const paramsName = (operationId) => {
  const [moduleName, ...rest] = operationId.split(".");
  const action = rest.pop() ?? "";
  const segments = rest.length ? rest : [moduleName];
  const resource = segments
    .map((segment, index) =>
      index < segments.length - 1 || action !== "index" ? singular(segment) : segment,
    )
    .map(pascal)
    .join("");
  return `I${VERBS[action] ?? pascal(action)}${resource}Params`;
};

// --- spec: which group owns each schema ------------------------------------
const specPath = resolveSpecPath();
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const schemas = spec.components?.schemas ?? {};

const refsIn = (node, found = new Set()) => {
  if (Array.isArray(node)) node.forEach((item) => refsIn(item, found));
  else if (node && typeof node === "object") {
    const ref = node.$ref;
    if (typeof ref === "string" && ref.startsWith("#/components/schemas/")) {
      const name = ref.slice("#/components/schemas/".length);
      if (!found.has(name)) {
        found.add(name);
        refsIn(schemas[name], found);
      }
    }
    Object.values(node).forEach((value) => refsIn(value, found));
  }
  return found;
};

const operations = [];
for (const [path, item] of Object.entries(spec.paths ?? {})) {
  for (const method of METHODS) {
    const op = item[method];
    if (op?.operationId) operations.push({ path, method, op, group: groupForOperation(op.operationId) });
  }
}

const usage = new Map(); // schema → Map(group → count)
for (const { op, group } of operations) {
  for (const name of refsIn(op)) {
    const counts = usage.get(name) ?? new Map();
    counts.set(group, (counts.get(group) ?? 0) + 1);
    usage.set(name, counts);
  }
}
const ownerOf = (name) => {
  const counts = [...(usage.get(name) ?? [])];
  if (!counts.length) return FALLBACK_GROUP;
  return counts.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
};

// --- openapi-typescript output → per-schema / per-operation type text ------
const raw = astToString(await openapiTS(pathToFileURL(specPath), { alphabetize: true }));
const source = ts.createSourceFile("api.ts", raw, ts.ScriptTarget.Latest, true);
const memberName = (member) => (member.name ? member.name.text ?? member.name.getText(source) : "");
const findInterface = (name) =>
  source.statements.find((s) => ts.isInterfaceDeclaration(s) && s.name.text === name);
const memberType = (members, name) => members.find((m) => memberName(m) === name)?.type;

const schemaTypes = new Map();
const schemaLiteral = memberType(findInterface("components").members, "schemas");
for (const member of schemaLiteral.members) schemaTypes.set(memberName(member), member.type);

const queryTypes = new Map();
for (const member of findInterface("operations").members) {
  const parameters = memberType(member.type.members, "parameters");
  const query = parameters && ts.isTypeLiteralNode(parameters) && memberType(parameters.members, "query");
  if (query && query.kind !== ts.SyntaxKind.NeverKeyword) queryTypes.set(memberName(member), query);
}

// --- names -----------------------------------------------------------------
const tsNames = new Map();
const taken = new Set();
for (const name of Object.keys(schemas).sort()) {
  const isObject = ts.isTypeLiteralNode(schemaTypes.get(name));
  const prefix = isObject ? "I" : "T";
  const short = `${prefix}${pascal(name.replace(/Resource$/, ""))}`;
  const full = `${prefix}${pascal(name)}`;
  const chosen = taken.has(short) || Object.hasOwn(schemas, name.replace(/Resource$/, "")) && name.endsWith("Resource") ? full : short;
  tsNames.set(name, chosen);
  taken.add(chosen);
}

// --- emit ------------------------------------------------------------------
/** Every declaration the spec yields, by name: its group, text, and the schema names it uses. */
const decls = new Map();

const SCHEMA_REF = /components\["schemas"\]\["([^"]+)"\]/g;
/**
 * A node's source text, moved to the left margin and re-indented from openapi-typescript's 4 spaces
 * to this repo's 2.
 */
const nodeText = (node) => {
  const lines = node.getText(source).split("\n");
  const base = lines.length > 1 ? lines.at(-1).match(/^ */)[0].length : 0;
  return lines
    .map((line, index) => {
      if (index === 0) return line;
      const indent = Math.max(0, line.match(/^ */)[0].length - base);
      return " ".repeat(indent / 2) + line.trimStart();
    })
    .join("\n");
};

const declare = (name, node, group, doc, transform = (text) => text) => {
  const uses = new Set();
  const body = nodeText(node).replace(SCHEMA_REF, (_match, schema) => {
    uses.add(tsNames.get(schema));
    return tsNames.get(schema);
  });
  const text = ts.isTypeLiteralNode(node)
    ? `/** ${doc} */\nexport interface ${name} ${body}`
    : `/** ${doc} */\nexport type ${name} = ${body};`;
  decls.set(name, { group, text: transform(text), uses });
};

for (const name of Object.keys(schemas).sort()) {
  declare(tsNames.get(name), schemaTypes.get(name), ownerOf(name), `\`${name}\``);
}

// Laravel's paginator always reads `page`; Scramble only documents it when a FormRequest does.
const PAGE_MEMBER = "  /** The page to read (Laravel's paginator reads it whether or not it's documented). */\n  page?: number;\n}";
// A clash (`/v1/payment-intents` and `/v1/field/payment-intents` are both "list payment intents")
// keeps the plain name for the shortest path and prefixes the others with their module.
const withQuery = operations.filter(({ op }) => queryTypes.has(op.operationId));
const byName = Map.groupBy(withQuery, ({ op }) => paramsName(op.operationId));
const operationParamsName = new Map();
for (const [name, ops] of byName) {
  const ranked = ops.toSorted(
    (a, b) => a.path.split("/").length - b.path.split("/").length || a.path.localeCompare(b.path),
  );
  ranked.forEach(({ op }, index) => {
    const modulePrefix = pascal(op.operationId.split(".")[0]);
    operationParamsName.set(op.operationId, index === 0 ? name : name.replace(/^I([A-Z][a-z]*)/, `I$1${modulePrefix}`));
  });
}
for (const { path, method, op, group } of withQuery) {
  const query = queryTypes.get(op.operationId);
  const members = new Set(query.members?.map(memberName) ?? []);
  const addPage = members.has("per_page") && !members.has("page");
  declare(
    operationParamsName.get(op.operationId),
    query,
    group,
    `\`${method.toUpperCase()} ${path}\` query params.`,
    (text) => (addPage ? text.replace(/\}$/, PAGE_MEMBER) : text),
  );
}

// --- write into each opted-in `<group>.interface.ts` ------------------------
// `// <api:types>` takes every type the group owns that the file doesn't declare by hand;
// `// <api:types IBill IObligation>` takes just those (and what they need from the same group).
const REGION = /^\/\/ <api:types( [^>]*)?>\n[\s\S]*?^\/\/ <\/api:types>$/m;
const REGION_NOTE =
  "// Generated by `npm run api:types` from the backend's OpenAPI spec — don't edit between these markers.";

const exportedNames = (text) => {
  const file = ts.createSourceFile("x.ts", text, ts.ScriptTarget.Latest, true);
  const names = new Set();
  for (const statement of file.statements) {
    const exported = statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (exported && (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement))) {
      names.add(statement.name.text);
    }
    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      statement.exportClause.elements.forEach((element) => names.add(element.name.text));
    }
  }
  return names;
};

const interfaceFiles = readdirSync(INTERFACE_DIR)
  .filter((file) => file.endsWith(".interface.ts"))
  .map((file) => ({ file: join(INTERFACE_DIR, file), group: file.replace(".interface.ts", "") }))
  .map((entry) => ({ ...entry, text: readFileSync(entry.file, "utf8"), created: false }))
  .map((entry) => ({ ...entry, match: entry.text.match(REGION) }));

// A group the spec has but `interface/` doesn't (a new backend module) gets a file of its own.
const specGroups = new Set([...decls.values()].map((d) => d.group));
const existingGroups = new Set(interfaceFiles.map((entry) => entry.group));
for (const group of [...specGroups].sort()) {
  if (existingGroups.has(group)) continue;
  const text = `/**\n * The \`${group}\` API group. Created by \`npm run api:types\` for a new backend module: the types\n * between the markers come from the spec; add hand-written ones (envelopes, UI types) outside them.\n */\n\n// <api:types>\n// </api:types>\n`;
  interfaceFiles.push({ file: join(INTERFACE_DIR, `${group}.interface.ts`), group, text, created: true, match: text.match(REGION) });
}

const optedIn = interfaceFiles.filter((entry) => entry.match);
const notSynced = interfaceFiles.filter((entry) => !entry.match && specGroups.has(entry.group));
// Names another interface file exports by hand — a bare region never redeclares them, since the
// `index.ts` barrel re-exports every group.
const handWrittenElsewhere = new Map(
  interfaceFiles.map((entry) => [entry.group, exportedNames(entry.text.replace(REGION, ""))]),
);

/** What each opted-in file will declare: its selected generated names plus its hand-written ones. */
const plans = optedIn.map((entry) => {
  const handWritten = exportedNames(entry.text.replace(REGION, ""));
  const requested = entry.match[1]?.trim().split(/\s+/).filter(Boolean);
  for (const name of requested ?? []) {
    if (!decls.has(name)) throw new Error(`${relative(ROOT, entry.file)}: the spec has no ${name}.`);
  }
  const declaredByHand = (name) =>
    [...handWrittenElsewhere].some(([group, names]) => group !== entry.group && names.has(name)) ||
    handWritten.has(name);
  const selected = new Set(
    requested ??
      [...decls].filter(([name, d]) => d.group === entry.group && !declaredByHand(name)).map(([n]) => n),
  );
  // Pull in same-group types the selected ones use, so the region is self-contained.
  for (const name of selected) {
    for (const used of decls.get(name).uses) {
      if (decls.get(used).group === entry.group && !handWritten.has(used)) selected.add(used);
    }
  }
  return { ...entry, handWritten, selected };
});
const provider = new Map(); // name → group whose .interface.ts exports it
for (const plan of plans) for (const name of [...plan.selected, ...plan.handWritten]) provider.set(name, plan.group);

const outputs = new Map();
const problems = [];
for (const plan of plans) {
  const imports = new Map();
  for (const name of plan.selected) {
    for (const used of decls.get(name).uses) {
      if (plan.selected.has(used) || plan.handWritten.has(used)) continue;
      const from = provider.get(used);
      if (!from) {
        problems.push(`${relative(ROOT, plan.file)}: ${name} uses ${used}, which no interface file declares — add it to the ${decls.get(used).group} markers.`);
        continue;
      }
      imports.set(from, (imports.get(from) ?? new Set()).add(used));
    }
  }
  const importLines = [...imports]
    .sort()
    .map(([from, names]) => `import type { ${[...names].sort().join(", ")} } from "./${from}.interface";`);
  const body = [...plan.selected].sort().map((name) => decls.get(name).text);
  const region = [`// <api:types${plan.match[1] ?? ""}>`, REGION_NOTE, "", ...[importLines.join("\n"), ...body].filter(Boolean).flatMap((block) => [block, ""]), "// </api:types>"].join("\n");
  outputs.set(plan.file, plan.text.replace(REGION, region));
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const changed = plans.filter((plan) => plan.created || outputs.get(plan.file) !== plan.text);
const status = (plan) => (plan.created ? "created  " : outputs.get(plan.file) !== plan.text ? "updated  " : "unchanged");

if (process.argv.includes("--check")) {
  if (changed.length) {
    console.error(`Out of date with ${specPath}:`);
    for (const plan of changed) console.error(`  ${status(plan).trim()}  ${relative(ROOT, plan.file)}`);
    console.error("Run npm run api:types.");
    process.exit(1);
  }
  console.log(`${plans.length} interface files are up to date.`);
} else {
  const barrelPath = join(INTERFACE_DIR, "index.ts");
  let barrel = readFileSync(barrelPath, "utf8");
  for (const plan of plans) {
    writeFileSync(plan.file, outputs.get(plan.file));
    if (plan.created) barrel = `${barrel.trimEnd()}\nexport * from "./${plan.group}.interface";\n`;
  }
  writeFileSync(barrelPath, barrel);
  console.log(`From ${specPath}:`);
  for (const plan of plans) console.log(`  ${status(plan)}  ${relative(ROOT, plan.file)}`);
  if (notSynced.length) {
    console.log(`  not synced (no <api:types> markers): ${notSynced.map((e) => e.group).join(", ")}`);
  }
}
