import { z } from "zod";
import { AppError } from "../middleware/errorHandler.js";
import type { Lead } from "../models/lead.js";
import { logger } from "../utils/logger.js";
import { isValidUrl, normalizeNiche, supportedNiches } from "../utils/normalization.js";
import { dedupeBatch, filterExisting } from "./deduplicationService.js";
import type { GooglePlacesService } from "./googlePlacesService.js";
import { qualifyLead } from "./leadQualificationService.js";
import type { GoogleSheetsService } from "./googleSheetsService.js";

export const searchRequestSchema = z.object({
  state: z.string().min(1).default("California"),
  cities: z.array(z.string().min(1)).min(1).max(25),
  niches: z.array(z.string().min(1)).min(1).max(10),
  limit_per_niche: z.number().int().min(1).max(100).default(100),
});

export type SearchRequest = z.infer<typeof searchRequestSchema>;

export interface SearchSummary {
  searched: number;
  newLeads: number;
  duplicates: number;
  saved: number;
}

export interface SearchAndSaveResult {
  summary: SearchSummary;
  errors: Array<{ city: string; niche: string; message: string }>;
}

interface ProcessorDeps {
  places: GooglePlacesService;
  sheets: GoogleSheetsService;
  websiteTimeoutMs?: number;
  websiteConcurrency?: number;
}

/** Lightweight HTTP reachability probe — one HEAD/GET, no crawling. */
export async function probeWebsite(url: string, timeoutMs = 6000): Promise<boolean | null> {
  if (!isValidUrl(url)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // Prefer HEAD (cheap); fall back to GET since some hosts reject HEAD.
    const head = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
    });
    if (head.ok) return true;
    if (head.status === 405 || head.status === 501) {
      const get = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        redirect: "follow",
        headers: { "user-agent": "ca-leadgen-bot/1.0" },
      });
      return get.ok;
    }
    return false;
  } catch {
    return null; // network/DNS/timeout -> "unknown", not a hard failure
  } finally {
    clearTimeout(timer);
  }
}

/** Run async tasks with bounded concurrency. */
export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i] as T);
    }
  });
  await Promise.all(workers);
  return results;
}

export async function searchAndSaveLeads(
  input: SearchRequest,
  deps: ProcessorDeps,
): Promise<SearchAndSaveResult> {
  const normalizedNiches: string[] = [];
  for (const raw of input.niches) {
    const canonical = normalizeNiche(raw);
    if (!canonical) {
      throw new AppError(
        "VALIDATION_ERROR",
        `Unsupported niche "${raw}". Supported: ${supportedNiches().join(", ")}.`,
        400,
      );
    }
    if (!normalizedNiches.includes(canonical)) normalizedNiches.push(canonical);
  }

  const allLeads: Lead[] = [];
  const errors: SearchAndSaveResult["errors"] = [];

  for (const city of input.cities) {
    for (const niche of normalizedNiches) {
      try {
        const found = await deps.places.searchBusinesses({
          city,
          state: input.state,
          nicheCanonical: niche,
          limit: input.limit_per_niche,
        });
        allLeads.push(...found);
        logger.info({ city, niche, found: found.length, msg: "Places search complete" });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Places search failed";
        logger.error({ city, niche, msg: message });
        errors.push({ city, niche, message });
        // Abort loudly on auth/quota failures rather than silently saving partial data.
        if (err instanceof AppError && err.status === 429) throw err;
        if (err instanceof AppError && err.code === "GOOGLE_PLACES_AUTH_ERROR") throw err;
      }
    }
  }

  const searched = allLeads.length;

  // Enrich: website probe + qualification scoring (bounded concurrency, non-fatal).
  const enriched = await mapWithConcurrency(
    allLeads,
    deps.websiteConcurrency ?? 5,
    async (lead) => {
      let reachable: boolean | null = null;
      if (lead.website && isValidUrl(lead.website)) {
        try {
          reachable = await probeWebsite(lead.website, deps.websiteTimeoutMs ?? 6000);
        } catch {
          reachable = null;
        }
      }
      const q = qualifyLead(lead, reachable);
      return { ...lead, ...q, collectedAt: lead.collectedAt ?? new Date().toISOString() };
    },
  );

  const batch = dedupeBatch(enriched);

  // Compare against the sheet.
  await deps.sheets.ensureHeader();
  const existing = await deps.sheets.readExisting();
  const fresh = filterExisting(batch.unique, existing.placeIds, existing.fallbackKeys);

  const saved = await deps.sheets.appendLeads(fresh.unique);

  const duplicates = batch.duplicates + fresh.duplicates;
  logger.info({
    searched,
    newLeads: fresh.unique.length,
    duplicates,
    saved,
    msg: "search-and-save complete",
  });

  return {
    summary: { searched, newLeads: fresh.unique.length, duplicates, saved },
    errors,
  };
}
