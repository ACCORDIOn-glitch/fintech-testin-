import { env } from "../config/env.js";

export interface BrowserConfig {
  enabled: boolean;
  width: number;
  height: number;
  headless: boolean;
  recordingsDir: string;
}

/**
 * Browser-recording configuration. Disabled by default; the recorder refuses
 * to launch unless BROWSER_RECORDING_ENABLED=true.
 *
 * Scope guard: the recorder audits permitted workflows (Swagger UI testing,
 * local dashboard activity). It is NEVER used to scrape Google Maps HTML or
 * bypass Google API restrictions — Places API remains the only data source.
 */
export function getBrowserConfig(): BrowserConfig {
  return {
    enabled: env.BROWSER_RECORDING_ENABLED,
    width: env.BROWSER_WIDTH,
    height: env.BROWSER_HEIGHT,
    headless: env.BROWSER_HEADLESS,
    recordingsDir: "recordings",
  };
}
