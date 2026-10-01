/** Canonical internal lead model. Single source of truth for a collected business. */
export interface Lead {
  placeId: string;
  businessName: string;
  /** Canonical niche key, e.g. "plumber" | "electrician" | future niches. */
  niche: string;
  address: string;
  city: string;
  state: string;
  postalCode?: string;
  phone?: string;
  website?: string;
  rating?: number;
  reviewCount?: number;
  latitude?: number;
  longitude?: number;
  /** Always "google_places" for this provider; keeps model extensible. */
  source: string;
  websiteStatus?: WebsiteStatus;
  opportunityScore?: number;
  opportunityReason?: string;
  /** ISO-8601 timestamp of collection. */
  collectedAt: string;
}

export type WebsiteStatus = "active" | "unreachable" | "missing" | "unknown";

export const SHEET_COLUMNS = [
  "Business Name",
  "Niche",
  "City",
  "State",
  "Address",
  "Postal Code",
  "Phone",
  "Website",
  "Google Rating",
  "Review Count",
  "Website Status",
  "Opportunity Score",
  "Opportunity Reason",
  "Place ID",
  "Source",
  "Collected At",
] as const;

/** Map a Lead to a Sheets row matching SHEET_COLUMNS order. */
export function leadToRow(lead: Lead): (string | number)[] {
  return [
    lead.businessName,
    lead.niche,
    lead.city,
    lead.state,
    lead.address,
    lead.postalCode ?? "",
    lead.phone ?? "",
    lead.website ?? "",
    lead.rating ?? "",
    lead.reviewCount ?? "",
    lead.websiteStatus ?? "unknown",
    lead.opportunityScore ?? "",
    lead.opportunityReason ?? "",
    lead.placeId,
    lead.source,
    lead.collectedAt,
  ];
}

/** Best-effort inverse mapping (header-driven) used by tests and import helpers. */
export function rowToLead(row: Record<string, string>): Lead {
  return {
    businessName: row["Business Name"] ?? "",
    niche: row["Niche"] ?? "",
    city: row["City"] ?? "",
    state: row["State"] ?? "",
    address: row["Address"] ?? "",
    postalCode: row["Postal Code"] || undefined,
    phone: row["Phone"] || undefined,
    website: row["Website"] || undefined,
    rating: row["Google Rating"] ? Number(row["Google Rating"]) : undefined,
    reviewCount: row["Review Count"] ? Number(row["Review Count"]) : undefined,
    websiteStatus: (row["Website Status"] as WebsiteStatus) || "unknown",
    opportunityScore: row["Opportunity Score"] ? Number(row["Opportunity Score"]) : undefined,
    opportunityReason: row["Opportunity Reason"] || undefined,
    placeId: row["Place ID"] ?? "",
    source: row["Source"] || "google_places",
    collectedAt: row["Collected At"] || new Date().toISOString(),
  };
}
