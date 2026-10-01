import type { NextFunction, Request, Response } from "express";

/** Protects private endpoints with `Authorization: Bearer <API_SECRET>`. */
export function createAuthMiddleware(apiSecret: string) {
  return function auth(req: Request, res: Response, next: NextFunction): void {
    const header = req.header("authorization");
    if (!header || !header.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Missing or invalid Authorization header." },
      });
      return;
    }
    const token = header.slice("Bearer ".length).trim();
    if (token !== apiSecret) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Invalid API key." },
      });
      return;
    }
    next();
  };
}
