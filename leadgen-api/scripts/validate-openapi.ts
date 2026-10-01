/**
 * Development check: validates the OpenAPI document stays synchronized with
 * the implementation. Run with `npm run openapi:check`.
 *
 * Checks:
 *  1. Valid OpenAPI 3.1 document shape.
 *  2. Every implemented public route is documented.
 *  3. Every local $ref resolves to a real schema.
 *  4. Every operation has a description + at least one response.
 *  5. Protected routes declare the bearerAuth security scheme.
 *  6. No real secret values leak into the document.
 */
import { openApiSpec } from "../src/docs/openapi.js";

interface Spec {
  openapi: string;
  paths: Record<
    string,
    Record<
      string,
      {
        responses?: Record<string, unknown>;
        description?: string;
        summary?: string;
        security?: unknown;
      }
    >
  >;
  components: { schemas: Record<string, unknown>; securitySchemes: Record<string, unknown> };
}

const IMPLEMENTED_ROUTES = [
  "GET /health",
  "GET /openapi.json",
  "GET /api/leads/config",
  "POST /api/leads/search-and-save",
  "GET /api/leads/stats",
  "GET /api/recordings",
  "POST /api/recordings/start",
  "POST /api/recordings/stop",
];

const PROTECTED_ROUTES = IMPLEMENTED_ROUTES.filter((r) => r.includes("/api/"));

const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) failures.push(message);
};

const spec = openApiSpec as unknown as Spec;

check(/^3\.1\./.test(spec.openapi), `openapi version must be 3.1.x (got ${spec.openapi})`);
check(Boolean(spec.components?.securitySchemes?.bearerAuth), "bearerAuth security scheme missing");

// 2. Route coverage — convert Express-style to spec paths (no params in this API).
for (const route of IMPLEMENTED_ROUTES) {
  const [method, path] = route.split(" ") as [string, string];
  const op = spec.paths[path]?.[method.toLowerCase()];
  check(Boolean(op), `implemented route not documented: ${route}`);
  if (op) {
    check(Boolean(op.description || op.summary), `${route} has no description/summary`);
    check(
      Boolean(op.responses) && Object.keys(op.responses).length > 0,
      `${route} documents no responses`,
    );
  }
}

// 3. $ref resolution.
const resolveRef = (ref: string): unknown => {
  const parts = ref.replace(/^#\//, "").split("/");
  let node: unknown = spec;
  for (const part of parts) {
    node = (node as Record<string, unknown>)?.[part];
    if (node === undefined) return undefined;
  }
  return node;
};
const refs: string[] = [];
const collect = (node: unknown) => {
  if (Array.isArray(node)) {
    node.forEach(collect);
  } else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k === "$ref" && typeof v === "string" && v.startsWith("#/")) refs.push(v);
      else collect(v);
    }
  }
};
collect(spec);
for (const ref of new Set(refs)) {
  check(resolveRef(ref) !== undefined, `unresolvable $ref: ${ref}`);
}

// 4. Protected routes require bearerAuth.
for (const route of PROTECTED_ROUTES) {
  const [method, path] = route.split(" ") as [string, string];
  const op = spec.paths[path]?.[method.toLowerCase()];
  const secured = JSON.stringify(op?.security ?? []).includes("bearerAuth");
  check(secured, `${route} does not declare bearerAuth security`);
}

// 5. Secret leak scan — real env values must never appear in the document.
const serialized = JSON.stringify(spec);
for (const name of ["API_SECRET", "GOOGLE_MAPS_API_KEY", "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"]) {
  const value = process.env[name];
  if (value && value.length >= 8 && serialized.includes(value)) {
    failures.push(`spec leaks real secret value from ${name}`);
  }
}
check(!/AIza[0-9A-Za-z_-]{10,}/.test(serialized), "spec contains a Google-API-key-like string");
check(!/BEGIN PRIVATE KEY/.test(serialized), "spec contains a private key block");

if (failures.length > 0) {
  console.error("OpenAPI check FAILED:");
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}
console.log(
  `OpenAPI check passed: ${IMPLEMENTED_ROUTES.length} routes documented, ${refs.length} $refs resolved.`,
);
