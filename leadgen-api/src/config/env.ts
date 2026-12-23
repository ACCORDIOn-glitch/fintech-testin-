import "dotenv/config";
import { z } from "zod";

/** Parse booleans from env strings correctly ("false" must stay false). */
function envBoolean(defaultValue: boolean) {
  return z
    .union([z.boolean(), z.string()])
    .default(defaultValue)
    .transform((v) => v === true || v === "true" || v === "1" || v === "yes")
    .pipe(z.boolean());
}

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_SECRET: z.string().min(8, "API_SECRET must be at least 8 characters"),
  GOOGLE_MAPS_API_KEY: z.string().default(""),
  GOOGLE_SHEET_ID: z.string().default(""),
  GOOGLE_SHEET_NAME: z.string().min(1).default("Leads"),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  GOOGLE_SERVICE_ACCOUNT_JSON: z.string().optional(),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.string().email().optional(),
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: z.string().optional(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  PLACES_RATE_LIMIT_MS: z.coerce.number().int().min(0).default(250),
  PLACES_MAX_PAGES_PER_QUERY: z.coerce.number().int().min(1).max(5).default(3),
  WEBSITE_CHECK_TIMEOUT_MS: z.coerce.number().int().min(1000).max(30000).default(6000),
  WEBSITE_CHECK_CONCURRENCY: z.coerce.number().int().min(1).max(20).default(5),
  BROWSER_RECORDING_ENABLED: envBoolean(false),
  BROWSER_WIDTH: z.coerce.number().int().min(320).max(7680).default(1440),
  BROWSER_HEIGHT: z.coerce.number().int().min(240).max(4320).default(900),
  BROWSER_HEADLESS: envBoolean(true),
  LIVE_MODE: envBoolean(false),
  ATLAS_SESSION_SECRET: z.string().min(32, "ATLAS_SESSION_SECRET must be at least 32 characters").default("atlas-development-session-secret-change-me"),
  ATLAS_ADMIN_SECRET: z.string().min(16, "ATLAS_ADMIN_SECRET must be at least 16 characters").default("atlas-development-admin-secret"),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }
  return parsed.data;
}

export const env: Env = loadEnv();
