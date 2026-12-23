/**
 * Niche + string normalization helpers.
 * Adding a future niche = one entry in NICHE_ALIASES. No core changes needed.
 */

export const NICHE_ALIASES: Record<string, string[]> = {
  plumber: ["plumber", "plumbers", "plumbing", "plumbing contractor", "plumbing contractors"],
  electrician: [
    "electrician",
    "electricians",
    "electrical contractor",
    "electrical contractors",
    "electrical",
    "electric",
  ],
  // Future niches (documentation for extensibility; activated by adding aliases):
  // roofer: ["roofer", "roofers", "roofing", "roofing contractor"],
  // hvac: ["hvac", "hvac contractor", "heating and air"],
  // dentist: ["dentist", "dentists", "dental"],
  // lawyer: ["lawyer", "lawyers", "law firm", "attorney"],
};

const aliasToCanonical = new Map<string, string>();
for (const [canonical, aliases] of Object.entries(NICHE_ALIASES)) {
  for (const alias of aliases) {
    aliasToCanonical.set(alias.toLowerCase().trim(), canonical);
  }
}

/** Normalize a user-supplied niche string to its canonical key, or null if unsupported. */
export function normalizeNiche(input: string): string | null {
  const key = input.toLowerCase().trim().replace(/\s+/g, " ");
  return aliasToCanonical.get(key) ?? null;
}

export function supportedNiches(): string[] {
  return Object.keys(NICHE_ALIASES);
}

/** Display/search term for a canonical niche ("plumber" -> "plumbers"). */
export function nicheSearchTerm(canonical: string): string {
  if (canonical === "plumber") return "plumbers";
  if (canonical === "electrician") return "electricians";
  return canonical;
}

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Normalize to digits only, preserving leading country handling loosely. */
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  // Strip leading US country code for comparison stability.
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  return digits;
}

export function normalizeCity(city: string): string {
  return city.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Secondary dedupe key: normalized name + normalized phone + normalized city. */
export function fallbackDedupeKey(name: string, phone: string | undefined, city: string): string {
  return `${normalizeName(name)}|${phone ? normalizePhone(phone) : ""}|${normalizeCity(city)}`;
}

export function isValidUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
