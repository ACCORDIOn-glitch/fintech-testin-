/**
 * API integration tests with MOCKED Google services.
 * LIVE_MODE=false here: no real Places/Sheets calls are ever made.
 */
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("../src/services/googlePlacesService.js", () => ({
  GooglePlacesService: vi.fn().mockImplementation(() => ({
    searchBusinesses: vi
      .fn()
      .mockImplementation(
        async ({
          city,
          state,
          nicheCanonical,
        }: {
          city: string;
          state: string;
          nicheCanonical: string;
        }) => [
          {
            placeId: "mock-place-1",
            businessName: "Mock Plumbing Co.",
            niche: nicheCanonical,
            address: `1 Test St, ${city}, ${state}`,
            city,
            state,
            phone: "(213) 555-0100",
            source: "google_places",
            collectedAt: "2026-01-01T00:00:00.000Z",
          },
          {
            placeId: "mock-place-2",
            businessName: "Mock Electric LLC",
            niche: nicheCanonical,
            address: `2 Test St, ${city}, ${state}`,
            city,
            state,
            source: "google_places",
            collectedAt: "2026-01-01T00:00:00.000Z",
          },
        ],
      ),
    getDetails: vi.fn(),
  })),
  normalizePlaceDetails: vi.fn(),
}));

vi.mock("../src/services/googleSheetsService.js", () => ({
  GoogleSheetsService: vi.fn().mockImplementation(() => ({
    verifyAccess: vi.fn().mockResolvedValue({ title: "Mock Sheet" }),
    ensureHeader: vi.fn().mockResolvedValue(undefined),
    // Pretend mock-place-1 already exists so dedupe is exercised end-to-end.
    readExisting: vi.fn().mockResolvedValue({
      placeIds: new Set(["mock-place-1"]),
      fallbackKeys: new Set<string>(),
      rowCount: 1,
    }),
    appendLeads: vi.fn().mockImplementation(async (leads: unknown[]) => leads.length),
  })),
}));

const SECRET = "integration-test-secret-12345";
let app: import("express").Express;
let request: typeof import("supertest").default;

describe("integration (mocked Google services)", () => {
  beforeAll(async () => {
    vi.stubEnv("API_SECRET", SECRET);
    vi.stubEnv("GOOGLE_MAPS_API_KEY", "mock-key");
    vi.stubEnv("GOOGLE_SHEET_ID", "mock-sheet");
    vi.stubEnv("LIVE_MODE", "false");
    // Dynamic import AFTER env is stubbed (env.ts validates at import time).
    app = (await import("../src/app.js")).createApp();
    request = (await import("supertest")).default;
  });

  it("GET /health is public", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, status: "ok" });
  });

  it("GET /openapi.json serves the spec", async () => {
    const res = await request(app).get("/openapi.json");
    expect(res.status).toBe(200);
    expect(res.body.openapi).toMatch(/^3\.1\./);
    expect(res.body.paths).toHaveProperty("/api/leads/search-and-save");
  });

  it("GET /docs serves Swagger UI HTML", async () => {
    const res = await request(app).get("/docs/");
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/swagger/i);
  });

  it("protected routes reject missing auth", async () => {
    const res = await request(app).get("/api/leads/config");
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false });
  });

  it("POST /api/leads/search-and-save returns the mocked summary envelope", async () => {
    const res = await request(app)
      .post("/api/leads/search-and-save")
      .set("Authorization", `Bearer ${SECRET}`)
      .send({ cities: ["Fresno"], niches: ["plumber"], limit_per_niche: 10 });
    expect(res.status).toBe(200);
    // 2 found per mock, 1 pre-existing -> searched 2, newLeads 1, duplicates 1, saved 1.
    expect(res.body).toEqual({
      success: true,
      summary: { searched: 2, newLeads: 1, duplicates: 1, saved: 1 },
      errors: [],
    });
  });

  it("recordings endpoints refuse when disabled by default", async () => {
    const res = await request(app).get("/api/recordings").set("Authorization", `Bearer ${SECRET}`);
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe("RECORDING_DISABLED");
  });
});
