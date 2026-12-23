import { AppError } from "../middleware/errorHandler.js";
import type { Lead } from "../models/lead.js";
import { nicheSearchTerm, normalizeNiche } from "../utils/normalization.js";
import { logger } from "../utils/logger.js";

export interface PlacesSearchParams {
  city: string;
  state: string;
  nicheCanonical: string;
  limit: number;
}

interface TextSearchResponse {
  status: string;
  results: Array<{ place_id: string; name: string }>;
  next_page_token?: string;
  error_message?: string;
}

interface DetailsResponse {
  status: string;
  result?: {
    place_id: string;
    name: string;
    formatted_address?: string;
    formatted_phone_number?: string;
    international_phone_number?: string;
    website?: string;
    rating?: number;
    user_ratings_total?: number;
    geometry?: { location: { lat: number; lng: number } };
    address_components?: Array<{ long_name: string; short_name: string; types: string[] }>;
  };
  error_message?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Exponential-backoff fetch for Google API quota/rate-limit responses. */
async function fetchWithBackoff(url: string, attempts = 4): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(url);
      if (res.status === 429 || res.status === 500 || res.status === 503) {
        const wait = Math.min(8000, 500 * 2 ** attempt);
        logger.warn({ status: res.status, waitMs: wait, msg: "Google API throttled, backing off" });
        await sleep(wait);
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      const wait = Math.min(8000, 500 * 2 ** attempt);
      await sleep(wait);
    }
  }
  throw new AppError(
    "GOOGLE_PLACES_ERROR",
    "Google Places API request failed after retries.",
    502,
    lastError,
  );
}

function mapQuotaStatus(status: string, errorMessage?: string): never {
  if (status === "OVER_QUERY_LIMIT") {
    throw new AppError(
      "GOOGLE_PLACES_QUOTA_ERROR",
      "Google Places API quota exceeded. Reduce limit_per_niche or retry later.",
      429,
    );
  }
  if (status === "REQUEST_DENIED") {
    throw new AppError(
      "GOOGLE_PLACES_AUTH_ERROR",
      `Google Places API request denied: ${errorMessage ?? "check API key and enabled APIs."}`,
      502,
    );
  }
  throw new AppError("GOOGLE_PLACES_ERROR", `Google Places API error: ${status}`, 502);
}

export interface PlacesServiceOptions {
  apiKey: string;
  rateLimitMs?: number;
  maxPagesPerQuery?: number;
  fetchImpl?: typeof fetch;
}

export class GooglePlacesService {
  private apiKey: string;
  private rateLimitMs: number;
  private maxPages: number;

  constructor(opts: PlacesServiceOptions) {
    this.apiKey = opts.apiKey;
    this.rateLimitMs = opts.rateLimitMs ?? 250;
    this.maxPages = opts.maxPagesPerQuery ?? 3;
  }

  buildQuery(city: string, state: string, nicheCanonical: string): string {
    const term = nicheSearchTerm(nicheCanonical);
    return `${term} in ${city}, ${state}`;
  }

  /** Search one city+niche, following pagination up to maxPages, capped at `limit`. */
  async searchBusinesses(params: PlacesSearchParams): Promise<Lead[]> {
    const canonical = normalizeNiche(params.nicheCanonical) ?? params.nicheCanonical;
    const query = this.buildQuery(params.city, params.state, canonical);
    const placeIds: string[] = [];
    let pageToken: string | undefined;
    let pages = 0;

    // Text Search pagination: next_page_token needs a short delay before use.
    while (pages < this.maxPages && placeIds.length < params.limit) {
      const url = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
      url.searchParams.set("query", query);
      url.searchParams.set("key", this.apiKey);
      if (pageToken) url.searchParams.set("pagetoken", pageToken);

      const res = await fetchWithBackoff(url.toString());
      const data = (await res.json()) as TextSearchResponse;

      if (data.status === "OVER_QUERY_LIMIT" || data.status === "REQUEST_DENIED") {
        mapQuotaStatus(data.status, data.error_message);
      }
      if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
        mapQuotaStatus(data.status, data.error_message);
      }
      for (const r of data.results) {
        if (r.place_id && !placeIds.includes(r.place_id)) placeIds.push(r.place_id);
        if (placeIds.length >= params.limit) break;
      }
      pageToken = data.next_page_token;
      pages += 1;
      if (!pageToken || placeIds.length >= params.limit) break;
      await sleep(2000); // required before next_page_token becomes valid
      await sleep(this.rateLimitMs);
    }

    const leads: Lead[] = [];
    for (const placeId of placeIds.slice(0, params.limit)) {
      await sleep(this.rateLimitMs);
      const detail = await this.getDetails(placeId);
      if (detail) {
        detail.niche = canonical;
        detail.city = params.city;
        detail.state = params.state;
        leads.push(detail);
      }
    }
    return leads;
  }

  /** Fetch Place Details and normalize into the internal Lead model. */
  async getDetails(placeId: string): Promise<Lead | null> {
    const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
    url.searchParams.set("place_id", placeId);
    url.searchParams.set(
      "fields",
      [
        "place_id",
        "name",
        "formatted_address",
        "formatted_phone_number",
        "website",
        "rating",
        "user_ratings_total",
        "geometry",
        "address_components",
      ].join(","),
    );
    url.searchParams.set("key", this.apiKey);

    const res = await fetchWithBackoff(url.toString());
    const data = (await res.json()) as DetailsResponse;
    if (data.status !== "OK" || !data.result) {
      if (data.status === "OVER_QUERY_LIMIT" || data.status === "REQUEST_DENIED") {
        mapQuotaStatus(data.status, data.error_message);
      }
      logger.warn({ placeId, status: data.status, msg: "Place Details lookup failed, skipping" });
      return null;
    }
    return normalizePlaceDetails(data.result);
  }
}

/** Normalize a raw Place Details payload into a Lead. Exported for unit tests. */
export function normalizePlaceDetails(
  result: NonNullable<DetailsResponse["result"]>,
  overrides: Partial<Lead> = {},
): Lead {
  const components = result.address_components ?? [];
  const pick = (type: string) => components.find((c) => c.types.includes(type))?.long_name;
  const postalCode = pick("postal_code");
  const city = pick("locality") ?? pick("sublocality") ?? pick("administrative_area_level_2");
  const state = pick("administrative_area_level_1");

  return {
    placeId: result.place_id,
    businessName: result.name,
    niche: "",
    address: result.formatted_address ?? "",
    city: city ?? "",
    state: state ?? "",
    postalCode,
    phone: result.formatted_phone_number ?? result.international_phone_number,
    website: result.website,
    rating: result.rating,
    reviewCount: result.user_ratings_total,
    latitude: result.geometry?.location.lat,
    longitude: result.geometry?.location.lng,
    source: "google_places",
    websiteStatus: "unknown",
    collectedAt: new Date().toISOString(),
    ...overrides,
  };
}
