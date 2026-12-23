import { Router } from "express";

export const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});
