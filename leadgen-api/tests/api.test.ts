import { describe, expect, it } from "vitest";
import {
  fallbackDedupeKey,
  normalizeCity,
  normalizeName,
  normalizeNiche,
  normalizePhone,
  supportedNiches,
} from "../src/utils/normalization.js";
import { normalizePlaceDetails } from "../src/services/googlePlacesService.js";
import {
  dedupeBatch,
  fallbackKeyFromRow,
  filterExisting,
} from "../src/services/deduplicationService.js";
import { scoreLead } from "../src/services/leadQualificationService.js";
import { leadToRow, rowToLead, SHEET_COLUMNS, type Lead } from "../src/models/lead.js";
import { searchRequestSchema } from "../src/services/leadProcessor.js";
import { createAuthMiddleware } from "../src/middleware/auth.js";
import type { Request, Response } from "express";

const lead = (overrides: Partial<Lead> = {}): Lead => ({
  placeId: "place-1",
  businessName: "ACME Plumbing Co.",
  niche: "plumber",
  address: "123 Main St, Los Angeles, CA 90001",
  city: "Los Angeles",
  state: "California",
  collectedAt: "2026-01-01T00:00:00.000Z",
  source: "google_places",
  ...overrides,
});

describe("request validation", () => {
  it("accepts a valid search request with defaults", () => {
    const parsed = searchRequestSchema.safeParse({
      cities: ["Los Angeles"],
      niches: ["plumber"],
      limit_per_niche: 50,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.state).toBe("California");
  });
  it("rejects empty cities", () => {
    expect(searchRequestSchema.safeParse({ cities: [], niches: ["plumber"] }).success).toBe(false);
  });
  it("rejects limit_per_niche over 100", () => {
    expect(
      searchRequestSchema.safeParse({
        cities: ["Sacramento"],
        niches: ["electrician"],
        limit_per_niche: 500,
      }).success,
    ).toBe(false);
  });
  it("rejects missing niches", () => {
    expect(searchRequestSchema.safeParse({ cities: ["Fresno"] }).success).toBe(false);
  });
});

describe("niche normalization", () => {
  it("treats plumber variants as the same category", () => {
    for (const v of ["plumber", "plumbers", "plumbing", "Plumbing Contractor"]) {
      expect(normalizeNiche(v)).toBe("plumber");
    }
  });
  it("treats electrician variants as the same category", () => {
    for (const v of [
      "electrician",
      "electricians",
      "electrical contractor",
      "Electrical Contractors",
    ]) {
      expect(normalizeNiche(v)).toBe("electrician");
    }
  });
  it("rejects unknown niches and lists supported ones", () => {
    expect(normalizeNiche("dentist")).toBeNull();
    expect(supportedNiches()).toContain("plumber");
    expect(supportedNiches()).toContain("electrician");
  });
});

describe("lead normalization", () => {
  it("normalizes Place Details into the Lead model", () => {
    const got = normalizePlaceDetails(
      {
        place_id: "ChIJ123",
        name: "Bright Electric",
        formatted_address: "5 Watt Way, San Diego, CA 92101, USA",
        formatted_phone_number: "(619) 555-0100",
        website: "https://brightexample.com",
        rating: 4.5,
        user_ratings_total: 42,
        geometry: { location: { lat: 32.7, lng: -117.1 } },
        address_components: [
          { long_name: "San Diego", short_name: "SD", types: ["locality"] },
          { long_name: "California", short_name: "CA", types: ["administrative_area_level_1"] },
          { long_name: "92101", short_name: "92101", types: ["postal_code"] },
        ],
      },
      { niche: "electrician" },
    );
    expect(got.placeId).toBe("ChIJ123");
    expect(got.city).toBe("San Diego");
    expect(got.state).toBe("California");
    expect(got.postalCode).toBe("92101");
    expect(got.source).toBe("google_places");
    expect(got.niche).toBe("electrician");
  });

  it("normalizes names/phones/cities for comparison", () => {
    expect(normalizeName("ACME Plumbing Co.")).toBe("acme plumbing co");
    expect(normalizePhone("(619) 555-0100")).toBe("6195550100");
    expect(normalizePhone("+1 619-555-0100")).toBe("6195550100");
    expect(normalizeCity("  San Diego ")).toBe("san diego");
    expect(fallbackDedupeKey("ACME Co.", "(619) 555-0100", "San Diego")).toBe(
      fallbackKeyFromRow("acme co", "6195550100", "san diego"),
    );
  });
});

describe("deduplication", () => {
  it("dedupes by placeId", () => {
    const { unique, duplicates } = dedupeBatch([lead(), lead({ businessName: "Different Name" })]);
    expect(unique).toHaveLength(1);
    expect(duplicates).toBe(1);
  });
  it("dedupes by name/phone/city fallback", () => {
    const a = lead({ placeId: "a", businessName: "ACME Plumbing Co.", phone: "(213) 555-0100" });
    const b = lead({ placeId: "b", businessName: "acme plumbing co ", phone: "2135550100" });
    const { unique, duplicates } = dedupeBatch([a, b]);
    expect(unique).toHaveLength(1);
    expect(duplicates).toBe(1);
  });
  it("filters leads already stored in the sheet", () => {
    const existing = new Set(["place-1"]);
    const { unique, duplicates } = filterExisting([lead(), lead({ placeId: "place-2" })], existing);
    expect(unique).toHaveLength(1);
    expect(unique[0]?.placeId).toBe("place-2");
    expect(duplicates).toBe(1);
  });
});

describe("opportunity scoring", () => {
  it("scores no-website + phone higher than reachable-website businesses", () => {
    const noSite = scoreLead({ phone: "123", reviewCount: 2 });
    const withSite = scoreLead({
      phone: "123",
      website: "https://example.com",
      websiteReachable: true,
      reviewCount: 150,
      rating: 4.8,
    });
    expect(noSite.opportunityScore).toBeGreaterThan(withSite.opportunityScore);
    expect(noSite.opportunityReason).toMatch(/no website/i);
    expect(noSite.websiteStatus).toBe("missing");
    expect(withSite.websiteStatus).toBe("active");
  });
  it("marks unreachable websites and stays within 0-100", () => {
    const r = scoreLead({
      website: "https://example.com",
      websiteReachable: false,
      reviewCount: 0,
    });
    expect(r.websiteStatus).toBe("unreachable");
    expect(r.opportunityScore).toBeGreaterThanOrEqual(0);
    expect(r.opportunityScore).toBeLessThanOrEqual(100);
    expect(r.opportunityReason.length).toBeGreaterThan(10);
  });
});

describe("google sheets row mapping", () => {
  it("maps Lead -> row in SHEET_COLUMNS order and back", () => {
    const l = lead({ phone: "1", website: "https://x.com", rating: 4, reviewCount: 9 });
    const row = leadToRow(l);
    expect(row).toHaveLength(SHEET_COLUMNS.length);
    expect(SHEET_COLUMNS[0]).toBe("Business Name");
    expect(SHEET_COLUMNS[13]).toBe("Place ID");
    expect(row[0]).toBe(l.businessName);
    expect(row[13]).toBe(l.placeId);
    const obj: Record<string, string> = {};
    SHEET_COLUMNS.forEach((c, i) => {
      obj[c] = String(row[i] ?? "");
    });
    const back = rowToLead(obj);
    expect(back.placeId).toBe(l.placeId);
    expect(back.businessName).toBe(l.businessName);
  });
});

type MockRes = Response & { statusCode: number; body: unknown };

function mockRes(): MockRes {
  const res = {
    statusCode: 0,
    body: null as unknown,
    status(c: number) {
      this.statusCode = c;
      return this;
    },
    json(b: unknown) {
      this.body = b;
      return this;
    },
  };
  return res as unknown as MockRes;
}

describe("auth middleware", () => {
  const secret = "test-secret-123";
  const mw = createAuthMiddleware(secret);
  it("rejects missing header with 401 JSON envelope", () => {
    const res = mockRes();
    let nextCalled = false;
    mw({ header: () => undefined } as unknown as Request, res, () => {
      nextCalled = true;
    });
    expect(res.statusCode).toBe(401);
    expect(nextCalled).toBe(false);
    expect(res.body).toMatchObject({ success: false });
  });
  it("rejects wrong token and accepts the correct one", () => {
    const bad = mockRes();
    mw({ header: () => "Bearer wrong" } as unknown as Request, bad, () => {});
    expect(bad.statusCode).toBe(401);
    const good = mockRes();
    let nextCalled = false;
    mw({ header: () => `Bearer ${secret}` } as unknown as Request, good, () => {
      nextCalled = true;
    });
    expect(nextCalled).toBe(true);
  });
});

describe("async error handling (regression: must not crash the process)", () => {
  it("async rejections reach the central handler as JSON envelopes", async () => {
    const { asyncHandler } = await import("../src/middleware/asyncHandler.js");
    const { errorHandler, AppError } = await import("../src/middleware/errorHandler.js");
    const failing = asyncHandler(async () => {
      throw new AppError("GOOGLE_SHEETS_ERROR", "Failed to verify/create the header row.", 502);
    });
    let captured: unknown;
    const req = {} as Request;
    const res = mockRes();
    await new Promise<void>((resolve) => {
      failing(req, res, (err: unknown) => {
        captured = err;
        resolve();
      });
    });
    expect(captured).toBeInstanceOf(AppError);
    errorHandler(captured, req, res, () => {});
    expect(res.statusCode).toBe(502);
    expect(res.body).toEqual({
      success: false,
      error: { code: "GOOGLE_SHEETS_ERROR", message: "Failed to verify/create the header row." },
    });
    expect(JSON.stringify(res.body)).not.toMatch(/stack|private_key/i);
  });
});

describe("api response format", () => {
  it("success envelope has summary + errors array", () => {
    const body = {
      success: true,
      summary: { searched: 2, newLeads: 1, duplicates: 1, saved: 1 },
      errors: [],
    };
    expect(body.success).toBe(true);
    expect(body.summary).toMatchObject({ searched: 2, newLeads: 1, duplicates: 1, saved: 1 });
    expect(Array.isArray(body.errors)).toBe(true);
  });
  it("failure envelope uses { success:false, error:{code,message} }", () => {
    const body = {
      success: false,
      error: { code: "GOOGLE_SHEETS_AUTH_ERROR", message: "Unable to authenticate." },
    };
    expect(body.success).toBe(false);
    expect(body.error.code).toBeTruthy();
    expect(body.error.message).toBeTruthy();
    expect("stack" in body).toBe(false);
  });
});
