import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { AppError } from "../middleware/errorHandler.js";
import { logger } from "../utils/logger.js";
import { getBrowserConfig } from "./browserConfig.js";

export interface RecordingMetadata {
  id: string;
  /** Server-generated safe filename (e.g. lead-search-2026-09-30T16-30-00.webm). No paths. */
  filename: string;
  createdAt: string;
  /** Seconds; null while recording. */
  duration: number | null;
  status: "recording" | "completed" | "failed";
}

interface ActiveSession {
  meta: RecordingMetadata;
  browser: Browser;
  context: BrowserContext;
  startedAt: number;
  videoPath: string;
}

/** Filename-safe timestamp: 2026-09-30T16-30-00 */
export function timestampForFilename(date = new Date()): string {
  return date.toISOString().replace(/[:.]/g, "-").replace("T", "T").slice(0, 19);
}

export function sanitizeLabel(label: string): string {
  const clean = label
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return clean || "session";
}

/**
 * Manages Playwright Chromium sessions with video recording.
 * Disabled by default — start() throws RECORDING_DISABLED unless enabled.
 */
export class RecordingService {
  private sessions = new Map<string, ActiveSession>();
  private history: RecordingMetadata[] = [];

  async start(options: { label?: string; url?: string } = {}): Promise<{
    meta: RecordingMetadata;
    page: Page;
  }> {
    const config = getBrowserConfig();
    if (!config.enabled) {
      throw new AppError(
        "RECORDING_DISABLED",
        "Browser recording is disabled. Set BROWSER_RECORDING_ENABLED=true to enable it.",
        503,
      );
    }

    const id = randomUUID();
    const label = sanitizeLabel(options.label ?? "session");
    const createdAt = new Date().toISOString();
    const filename = `${label}-${timestampForFilename()}.webm`;
    const recordingsDir = path.resolve(config.recordingsDir);
    await fs.mkdir(recordingsDir, { recursive: true });

    let browser: Browser;
    try {
      browser = await chromium.launch({ headless: config.headless });
    } catch (err) {
      throw new AppError(
        "RECORDING_ERROR",
        "Unable to launch Chromium. Run `npx playwright install chromium` first.",
        500,
        err,
      );
    }

    try {
      const context = await browser.newContext({
        viewport: { width: config.width, height: config.height },
        recordVideo: { dir: recordingsDir, size: { width: config.width, height: config.height } },
      });
      const page = await context.newPage();
      // Never navigate to Google Maps — guard the permitted-workflow scope.
      if (options.url) {
        if (/google\.[a-z.]+\/maps/i.test(options.url)) {
          await browser.close();
          throw new AppError("RECORDING_ERROR", "Navigation to Google Maps is not permitted.", 400);
        }
        await page.goto(options.url);
      }
      const videoPath =
        (await page
          .video()
          ?.path()
          .catch(() => "")) ?? "";
      const meta: RecordingMetadata = {
        id,
        filename,
        createdAt,
        duration: null,
        status: "recording",
      };
      this.sessions.set(id, {
        meta,
        browser,
        context,
        startedAt: Date.now(),
        videoPath,
      });
      logger.info({ recordingId: id, filename, msg: "browser recording started" });
      return { meta: { ...meta }, page };
    } catch (err) {
      await browser.close().catch(() => {});
      if (err instanceof AppError) throw err;
      throw new AppError("RECORDING_ERROR", "Failed to start browser recording.", 500, err);
    }
  }

  async stop(id?: string): Promise<RecordingMetadata> {
    const target = id ? this.sessions.get(id) : [...this.sessions.values()].pop();
    if (!target) {
      throw new AppError("RECORDING_ERROR", "No active recording found.", 400);
    }
    const config = getBrowserConfig();
    const recordingsDir = path.resolve(config.recordingsDir);
    try {
      // Closing the context finalizes the video file.
      await target.context.close().catch(() => {});
      await target.browser.close().catch(() => {});
      const duration = (Date.now() - target.startedAt) / 1000;
      // Move Playwright's video to the timestamped filename.
      if (target.videoPath) {
        try {
          await fs.rename(target.videoPath, path.join(recordingsDir, target.meta.filename));
        } catch {
          // Keep the original file if rename fails; metadata still completes.
        }
      }
      target.meta.duration = Math.round(duration * 10) / 10;
      target.meta.status = "completed";
    } catch (err) {
      target.meta.status = "failed";
      throw new AppError("RECORDING_ERROR", "Failed to stop browser recording.", 500, err);
    } finally {
      this.sessions.delete(target.meta.id);
      this.history.push({ ...target.meta });
    }
    logger.info({ recordingId: target.meta.id, msg: "browser recording stopped" });
    return { ...target.meta };
  }

  list(): RecordingMetadata[] {
    const active = [...this.sessions.values()].map((s) => ({ ...s.meta }));
    return [...active, ...this.history.map((h) => ({ ...h }))];
  }
}

/** Shared singleton used by the recordings routes. */
export const recordingService = new RecordingService();
