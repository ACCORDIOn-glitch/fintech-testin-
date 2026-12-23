import { z } from "zod";
import type { Lead, WebsiteStatus } from "../models/lead.js";
import { isValidUrl } from "../utils/normalization.js";

export interface QualificationResult {
  opportunityScore: number;
  opportunityReason: string;
  websiteStatus: WebsiteStatus;
}

interface QualificationInput {
  phone?: string;
  website?: string;
  websiteReachable?: boolean | null;
  rating?: number;
  reviewCount?: number;
}

/**
 * Explainable opportunity scoring (0-100). Higher = more likely to benefit from
 * web-presence help. Signals only — never a guarantee of prospect quality.
 *
 * Isolated here so weights/copy can change without touching the pipeline.
 */
export function scoreLead(input: QualificationInput): QualificationResult {
  let score = 50; // neutral baseline
  const reasons: string[] = [];
  let websiteStatus: WebsiteStatus;

  const hasWebsite = Boolean(input.website && isValidUrl(input.website));

  if (!input.website) {
    websiteStatus = "missing";
  } else if (!hasWebsite) {
    websiteStatus = "unknown";
  } else if (input.websiteReachable === true) {
    websiteStatus = "active";
  } else if (input.websiteReachable === false) {
    websiteStatus = "unreachable";
  } else {
    websiteStatus = "unknown";
  }

  // --- Website presence (strongest signal) ---
  if (!hasWebsite) {
    score += 25;
    reasons.push("no website detected");
  } else if (websiteStatus === "unreachable") {
    score += 18;
    reasons.push("listed website appears unreachable");
  } else if (websiteStatus === "unknown") {
    score += 8;
    reasons.push("website reachability could not be verified");
  } else {
    score -= 12;
    reasons.push("has a reachable website");
  }

  // --- Contactability ---
  if (input.phone) {
    score += 7;
    reasons.push("has a listed phone number");
  } else {
    score -= 8;
    reasons.push("no phone number listed");
  }

  // --- Social proof / review volume ---
  const reviews = input.reviewCount ?? 0;
  if (reviews === 0) {
    score += 8;
    reasons.push("no Google reviews (incomplete online presence)");
  } else if (reviews < 10) {
    score += 6;
    reasons.push("low review count (<10)");
  } else if (reviews > 100) {
    score -= 10;
    reasons.push("high review volume (>100, established presence)");
  } else {
    score += 0;
    reasons.push("moderate review volume");
  }

  // --- Rating (weak signal) ---
  if (typeof input.rating === "number" && input.rating > 0 && input.rating < 3.5 && reviews >= 5) {
    score += 3;
    reasons.push("below-average rating may indicate need for reputation help");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  const sentence =
    reasons.length > 0 ? `Business ${reasons.join("; ")}.` : "No strong signals detected.";
  // Capitalize first letter for presentation.
  const opportunityReason = sentence.charAt(0).toUpperCase() + sentence.slice(1);

  return { opportunityScore: score, opportunityReason, websiteStatus };
}

/** Convenience: apply scoring to a Lead using its website reachability probe result. */
export function qualifyLead(
  lead: Lead,
  websiteReachable: boolean | null,
): Pick<Lead, "opportunityScore" | "opportunityReason" | "websiteStatus"> {
  const result = scoreLead({
    phone: lead.phone,
    website: lead.website,
    websiteReachable,
    rating: lead.rating,
    reviewCount: lead.reviewCount,
  });
  return result;
}

export const qualificationInputSchema = z.object({
  phone: z.string().optional(),
  website: z.string().optional(),
  websiteReachable: z.boolean().nullable().optional(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().min(0).optional(),
});
