import type { Lead } from "../models/lead.js";
import {
  fallbackDedupeKey,
  normalizeCity,
  normalizeName,
  normalizePhone,
} from "../utils/normalization.js";

export interface DedupeResult {
  unique: Lead[];
  duplicates: number;
}

/**
 * Remove duplicates within a freshly collected batch.
 * Primary key: placeId. Fallback: normalized name + normalized phone + city.
 */
export function dedupeBatch(leads: Lead[]): DedupeResult {
  const seenPlaceIds = new Set<string>();
  const seenFallback = new Set<string>();
  const unique: Lead[] = [];
  let duplicates = 0;

  for (const lead of leads) {
    if (seenPlaceIds.has(lead.placeId)) {
      duplicates += 1;
      continue;
    }
    const key = fallbackDedupeKey(lead.businessName, lead.phone, lead.city);
    if (seenFallback.has(key)) {
      duplicates += 1;
      continue;
    }
    seenPlaceIds.add(lead.placeId);
    seenFallback.add(key);
    unique.push(lead);
  }
  return { unique, duplicates };
}

/**
 * Filter out leads that already exist in the sheet.
 * `existingPlaceIds` comes from the sheet's Place ID column; `existingFallbackKeys`
 * optionally precomputed from existing rows for name/phone/city matching.
 */
export function filterExisting(
  leads: Lead[],
  existingPlaceIds: Set<string>,
  existingFallbackKeys: Set<string> = new Set(),
): DedupeResult {
  const unique: Lead[] = [];
  let duplicates = 0;
  for (const lead of leads) {
    if (existingPlaceIds.has(lead.placeId)) {
      duplicates += 1;
      continue;
    }
    const key = fallbackDedupeKey(lead.businessName, lead.phone, lead.city);
    if (existingFallbackKeys.has(key)) {
      duplicates += 1;
      continue;
    }
    unique.push(lead);
  }
  return { unique, duplicates };
}

/** Build fallback keys from raw sheet row fields (used when hydrating existing rows). */
export function fallbackKeyFromRow(name: string, phone: string, city: string): string {
  return `${normalizeName(name)}|${phone ? normalizePhone(phone) : ""}|${normalizeCity(city)}`;
}
