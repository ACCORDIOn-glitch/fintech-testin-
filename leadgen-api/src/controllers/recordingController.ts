import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../middleware/errorHandler.js";
import { recordingService } from "../browser/browserRecorder.js";
import { getBrowserConfig } from "../browser/browserConfig.js";

const startSchema = z.object({
  label: z.string().min(1).max(60).optional(),
  url: z.string().url().max(500).optional(),
});

const stopSchema = z.object({
  id: z.string().uuid().optional(),
});

function ensureEnabled(): void {
  if (!getBrowserConfig().enabled) {
    throw new AppError(
      "RECORDING_DISABLED",
      "Browser recording is disabled. Set BROWSER_RECORDING_ENABLED=true to enable it.",
      503,
    );
  }
}

export async function listRecordings(_req: Request, res: Response): Promise<void> {
  ensureEnabled();
  res.json({ success: true, data: recordingService.list() });
}

export async function startRecording(req: Request, res: Response): Promise<void> {
  ensureEnabled();
  const parsed = startSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid recording request.", 400);
  }
  const { meta } = await recordingService.start(parsed.data);
  res.json({ success: true, data: meta });
}

export async function stopRecording(req: Request, res: Response): Promise<void> {
  ensureEnabled();
  const parsed = stopSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid recording request.", 400);
  }
  const meta = await recordingService.stop(parsed.data.id);
  res.json({ success: true, data: meta });
}
