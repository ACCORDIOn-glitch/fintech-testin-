import { describe, expect, it } from "vitest";
import { openApiSpec } from "../src/docs/openapi.js";

const spec = openApiSpec as unknown as {
  openapi: string;
  paths: Record<string, Record<string, { security?: unknown[] }>>;
  components: { schemas: Record<string, unknown>; securitySchemes: Record<string, unknown> };
};

describe("openapi document", () => {
  it("is OpenAPI 3.1 with bearer auth configured", () => {
    expect(spec.openapi).toMatch(/^3\.1\./);
    expect(spec.components.securitySchemes).toHaveProperty("bearerAuth");
  });

  it("documents every public endpoint", () => {
    const documented = Object.entries(spec.paths).flatMap(([path, methods]) =>
      Object.keys(methods).map((m) => `${m.toUpperCase()} ${path}`),
    );
    for (const route of [
      "GET /health",
      "GET /openapi.json",
      "GET /api/leads/config",
      "POST /api/leads/search-and-save",
      "GET /api/leads/stats",
      "GET /api/recordings",
      "POST /api/recordings/start",
      "POST /api/recordings/stop",
    ]) {
      expect(documented).toContain(route);
    }
  });

  it("exposes the required reusable schemas", () => {
    for (const name of [
      "Lead",
      "LeadSearchRequest",
      "LeadSearchSummary",
      "ApiError",
      "HealthResponse",
      "StatsResponse",
      "Recording",
    ]) {
      expect(spec.components.schemas, name).toHaveProperty(name);
    }
  });

  it("protects /api/* operations with bearerAuth", () => {
    for (const [path, methods] of Object.entries(spec.paths)) {
      if (!path.startsWith("/api/")) continue;
      for (const op of Object.values(methods)) {
        expect(JSON.stringify(op.security ?? [])).toContain("bearerAuth");
      }
    }
  });

  it("documents the search-and-save success envelope from the brief", () => {
    const op = (
      spec.paths["/api/leads/search-and-save"] as Record<
        string,
        { responses: Record<string, { content: Record<string, { example: unknown }> }> }
      >
    ).post;
    const example = op.responses["200"].content["application/json"].example;
    expect(example).toEqual({
      success: true,
      summary: { searched: 200, newLeads: 145, duplicates: 55, saved: 145 },
      errors: [],
    });
  });

  it("contains no secret-like values in examples", () => {
    const serialized = JSON.stringify(spec);
    expect(serialized).not.toMatch(/AIza[0-9A-Za-z_-]{10,}/);
    expect(serialized).not.toMatch(/BEGIN PRIVATE KEY/);
  });
});
