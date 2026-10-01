import { Router } from "express";
import { env } from "../config/env.js";
import {
  listRecordings,
  startRecording,
  stopRecording,
} from "../controllers/recordingController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { createAuthMiddleware } from "../middleware/auth.js";

export const recordingRoutes = Router();

const auth = createAuthMiddleware(env.API_SECRET);

recordingRoutes.get("/", auth, asyncHandler(listRecordings));
recordingRoutes.post("/start", auth, asyncHandler(startRecording));
recordingRoutes.post("/stop", auth, asyncHandler(stopRecording));
