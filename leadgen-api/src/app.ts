import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./docs/openapi.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { healthRoutes } from "./routes/healthRoutes.js";
import { leadRoutes } from "./routes/leadRoutes.js";
import { recordingRoutes } from "./routes/recordingRoutes.js";
import { logger } from "./utils/logger.js";

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(express.json({ limit: "256kb" }));
  app.use(
    pinoHttp({
      logger,
      // Strip Authorization so tokens never reach logs.
      customProps: () => ({}),
      redact: ["req.headers.authorization", "req.headers.cookie"],
    }),
  );

  // Global safety net; tighter limit on the expensive search endpoint below.
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  });
  app.use(globalLimiter);

  const searchLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      error: { code: "RATE_LIMITED", message: "Too many search requests. Try again later." },
    },
  });

  // OpenAPI documentation (public; contains no secrets).
  app.get("/openapi.json", (_req, res) => {
    res.json(openApiSpec);
  });
  app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      customSiteTitle: "CA Local Lead-Gen API — Docs",
      swaggerOptions: { persistAuthorization: true },
    }),
  );

  app.use("/health", healthRoutes);
  app.use("/api/leads/search-and-save", searchLimiter);
  app.use("/api/leads", leadRoutes);
  app.use("/api/recordings", recordingRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: "Route not found." },
    });
  });

  app.use(errorHandler);
  return app;
}
