import { Router } from "express";
import { env } from "../config/env.js";
import { getConfig, getStats, searchAndSave } from "../controllers/leadController.js";
import { createAuthMiddleware } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

export const leadRoutes = Router();

const auth = createAuthMiddleware(env.API_SECRET);

leadRoutes.get("/config", auth, getConfig);
leadRoutes.get("/stats", auth, asyncHandler(getStats));
leadRoutes.post("/search-and-save", auth, asyncHandler(searchAndSave));
