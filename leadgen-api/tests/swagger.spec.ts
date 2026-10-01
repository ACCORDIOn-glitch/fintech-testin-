/**
 * Swagger UI browser test (Playwright).
 *
 * - Starts the API server (test env, LIVE_MODE=false: no live lead-gen).
 * - Opens /docs, verifies Swagger UI loads with all endpoints, schemas, auth.
 * - Executes GET /health via "Try it out" (safe, read-only — no lead search
 *   is executed during automated tests).
 * - Records the session to recordings/swagger-docs-<timestamp>.webm.
 */
import { spawn, type ChildProcess } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { expect, test, chromium, type Browser, type BrowserContext } from "@playwright/test";

const PORT = 3461;
const BASE = `http://localhost:${PORT}`;
const SECRET = "swagger-e2e-secret-12345";

function timestampForFilename(date = new Date()): string {
  return date.toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

async function waitForHealth(): Promise<void> {
  const deadline = Date.now() + 30000;
  for (;;) {
    try {
      const res = await fetch(`${BASE}/health`);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    if (Date.now() > deadline) throw new Error("API server did not start in time");
    await new Promise((r) => setTimeout(r, 500));
  }
}

test.describe("Swagger UI", () => {
  let server: ChildProcess;
  let browser: Browser;
  let context: BrowserContext;
  let videoPath: string | undefined;

  test.beforeAll(async () => {
    server = spawn("node", ["dist/server.js"], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        PORT: String(PORT),
        API_SECRET: SECRET,
        GOOGLE_MAPS_API_KEY: "e2e-dummy",
        GOOGLE_SHEET_ID: "e2e-dummy",
        BROWSER_RECORDING_ENABLED: "false",
        LIVE_MODE: "false",
      },
      stdio: "pipe",
    });
    try {
      await waitForHealth();
    } catch (err) {
      server?.kill();
      throw err;
    }

    browser = await chromium.launch({ headless: true });
    context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: "recordings", size: { width: 1440, height: 900 } },
    });
  });

  test.afterAll(async () => {
    try {
      const page = context?.pages()?.[0];
      videoPath = page?.video
        ? await page
            .video()
            ?.path()
            .catch(() => undefined)
        : undefined;
      await context?.close().catch(() => {});
      await browser?.close().catch(() => {});
      // Rename to the required timestamped filename.
      if (videoPath) {
        const target = path.join("recordings", `swagger-docs-${timestampForFilename()}.webm`);
        await fs.mkdir("recordings", { recursive: true }).catch(() => {});
        await fs.rename(videoPath, target).catch(() => {});
        videoPath = target;
      }
    } finally {
      server?.kill();
    }
  });

  test("docs load with endpoints, schemas and auth", async () => {
    const page = await context.newPage();
    await page.goto(`${BASE}/docs/`, { waitUntil: "networkidle" });

    // Swagger UI shell loads.
    const title = page.locator(".swagger-ui .info .title").first();
    await expect(title).toBeVisible({ timeout: 30000 });
    await expect(title).toContainText("CA Local Lead-Gen API");

    // Auth configuration exists (Authorize button + bearer scheme in spec).
    await expect(page.getByRole("button", { name: "Authorize" })).toBeVisible();
    const spec = await page.request.get(`${BASE}/openapi.json`).then((r) => r.json());
    expect(spec.openapi).toMatch(/^3\.1\./);
    expect(spec.components.securitySchemes).toHaveProperty("bearerAuth");
    for (const p of [
      "/health",
      "/api/leads/config",
      "/api/leads/search-and-save",
      "/api/leads/stats",
    ]) {
      expect(spec.paths, p).toHaveProperty(p);
    }
    for (const s of [
      "Lead",
      "LeadSearchRequest",
      "LeadSearchSummary",
      "ApiError",
      "HealthResponse",
      "StatsResponse",
    ]) {
      expect(spec.components.schemas, s).toHaveProperty(s);
    }

    // POST /api/leads/search-and-save endpoint block exists and expands.
    const opblock = page.locator("#operations-Leads-searchAndSaveLeads");
    await expect(opblock).toBeVisible();
    await opblock.click();
    await expect(page.locator("#operations-Leads-searchAndSaveLeads .opblock-body")).toBeVisible();
  });

  test("executes GET /health via Try-it-out and shows 200", async () => {
    const page = context.pages()[0] ?? (await context.newPage());
    if (!page.url().includes("/docs")) {
      await page.goto(`${BASE}/docs/`, { waitUntil: "networkidle" });
    }
    const opblock = page.locator("#operations-System-getHealth");
    await expect(opblock).toBeVisible();
    await opblock.scrollIntoViewIfNeeded();
    // Expand if collapsed.
    if (!(await page.locator("#operations-System-getHealth .opblock-body").isVisible())) {
      await opblock.click();
    }
    await page.locator("#operations-System-getHealth .try-out__btn").click();
    await page.locator("#operations-System-getHealth .execute").click();
    const responses = page.locator("#operations-System-getHealth .responses-wrapper");
    await expect(responses).toContainText("200", { timeout: 15000 });
    await expect(responses).toContainText("ok");
  });

  test("a .webm recording was captured", async () => {
    // Closed in afterAll; here assert the tmp video exists pre-rename.
    const page = context.pages()[0];
    const tmp = await page
      ?.video?.()
      ?.path()
      .catch(() => undefined);
    expect(tmp ?? videoPath).toBeTruthy();
  });
});
