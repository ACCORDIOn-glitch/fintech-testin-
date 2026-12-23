import type { Request, Response } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { GooglePlacesService } from "../services/googlePlacesService.js";
import { GoogleSheetsService } from "../services/googleSheetsService.js";
import { searchAndSaveLeads, searchRequestSchema } from "../services/leadProcessor.js";
import { supportedNiches } from "../utils/normalization.js";
import { logger } from "../utils/logger.js";

function buildServices() {
  const places = new GooglePlacesService({
    apiKey: env.GOOGLE_MAPS_API_KEY,
    rateLimitMs: env.PLACES_RATE_LIMIT_MS,
    maxPagesPerQuery: env.PLACES_MAX_PAGES_PER_QUERY,
  });
  const sheets = new GoogleSheetsService({
    spreadsheetId: env.GOOGLE_SHEET_ID,
    sheetName: env.GOOGLE_SHEET_NAME,
    credentialsPath: env.GOOGLE_APPLICATION_CREDENTIALS,
    serviceAccountJson: env.GOOGLE_SERVICE_ACCOUNT_JSON,
    serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    serviceAccountPrivateKey: env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
  });
  return { places, sheets };
}

export async function searchAndSave(req: Request, res: Response): Promise<void> {
  const parsed = searchRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((i) => `${i.path.join(".") || "body"}: ${i.message}`)
      .join("; ");
    throw new AppError("VALIDATION_ERROR", `Invalid request: ${message}`, 400);
  }

  logger.info({
    state: parsed.data.state,
    cities: parsed.data.cities,
    niches: parsed.data.niches,
    limit: parsed.data.limit_per_niche,
    msg: "search-and-save request start",
  });

  const { places, sheets } = buildServices();
  const result = await searchAndSaveLeads(parsed.data, {
    places,
    sheets,
    websiteTimeoutMs: env.WEBSITE_CHECK_TIMEOUT_MS,
    websiteConcurrency: env.WEBSITE_CHECK_CONCURRENCY,
  });

  res.json({ success: true, summary: result.summary, errors: result.errors });
}

export function getConfig(_req: Request, res: Response): void {
  res.json({
    success: true,
    data: {
      defaultState: "California",
      supportedNiches: supportedNiches(),
      sheetName: env.GOOGLE_SHEET_NAME,
      maxLimitPerNiche: 100,
      maxCities: 25,
    },
  });
}

export async function getStats(_req: Request, res: Response): Promise<void> {
  const { sheets } = buildServices();
  await sheets.ensureHeader();
  const existing = await sheets.readExisting();
  res.json({
    success: true,
    data: {
      storedLeads: existing.rowCount,
      knownPlaceIds: existing.placeIds.size,
      sheetName: env.GOOGLE_SHEET_NAME,
    },
  });
}

/** Non-Zod schema export for tests (keeps zod version pinned in one place). */
export const schemas = { z };
