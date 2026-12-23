import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { Router } from "express";
import { z } from "zod";
import QRCode from "qrcode";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  type AuthenticatorTransport,
  type VerifiedRegistrationResponse,
  type VerifiedAuthenticationResponse,
} from "@simplewebauthn/server";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { AtlasStore } from "../services/atlasStore.js";

const store = new AtlasStore();
export const atlasRoutes = Router();

const rpName = "Atlas Demo";
const rpID = process.env.NODE_ENV === "production" ? "atlas.example" : "127.0.0.1";
const origin = process.env.NODE_ENV === "production" ? "https://atlas.example" : "http://127.0.0.1:3000";

type PasskeyCredential = {
  credentialID: string;
  credentialPublicKey: string;
  counter: number;
  transports?: AuthenticatorTransport[];
};

const passkeyChallenges = new Map<string, string>();
const passkeys = new Map<string, PasskeyCredential[]>();
const qrIntents = new Map<string, { id: string; merchantName: string; amountMinor: number; currency: string; status: "pending" | "paid"; createdAt: string }>();
const faceVerifications = new Map<string, { status: "captured" | "verified"; capturedAt: string }>();

function tokenPayload(userId: string, expiresInSeconds = 60 * 60 * 8): string {
  const payload = Buffer.from(JSON.stringify({ userId, exp: Date.now() + expiresInSeconds * 1000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", env.ATLAS_SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function verifyToken(token: string): string {
  const parts = token.split(".");
  if (parts.length !== 2) throw new AppError("UNAUTHORIZED", "Invalid or expired session.", 401);
  const [payload, signature] = parts as [string, string];
  const expected = crypto.createHmac("sha256", env.ATLAS_SESSION_SECRET).update(payload).digest("base64url");
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    throw new AppError("UNAUTHORIZED", "Invalid or expired session.", 401);
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: string; exp?: number };
    if (!decoded.userId || !decoded.exp || decoded.exp < Date.now()) throw new Error();
    return decoded.userId;
  } catch {
    throw new AppError("UNAUTHORIZED", "Invalid or expired session.", 401);
  }
}

function customerUser(req: Request, res: Response, next: NextFunction): void {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) {
    next(new AppError("UNAUTHORIZED", "Missing Atlas session.", 401));
    return;
  }
  try {
    const userId = verifyToken(header.slice("Bearer ".length).trim());
    const user = store.findUserById(userId);
    if (!user) {
      next(new AppError("UNAUTHORIZED", "Session user no longer exists.", 401));
      return;
    }
    res.locals.atlasUser = user;
    next();
  } catch (error) {
    next(error);
  }
}

function adminUser(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";
  const expected = Buffer.from(env.ATLAS_ADMIN_SECRET);
  const supplied = Buffer.from(token);
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    next(new AppError("FORBIDDEN", "Admin credentials required.", 403));
    return;
  }
  next();
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  country: z.string().trim().length(2).transform((value) => value.toUpperCase()),
  currency: z.enum(["NGN", "USD", "GBP", "EUR", "GHS", "KES", "ZAR"]),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

const payoutSchema = z.object({
  recipientName: z.string().trim().min(2).max(80),
  bankName: z.string().trim().min(2).max(80),
  destinationAccountLastFour: z.string().regex(/^\d{4}$/),
  amountMinor: z.number().int().positive().max(100_000_000),
});

function parsedBody<T>(req: Request, res: Response, schema: z.ZodSchema<T>): T | undefined {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: result.error.issues.map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`).join("; "),
      },
    });
    return undefined;
  }
  return result.data;
}

function publicUserShape(user: { id: string; name: string; email: string; country: string; currency: string; kycStatus: string; role: string; createdAt: string }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    country: user.country,
    currency: user.currency,
    kycStatus: user.kycStatus,
    role: user.role,
    createdAt: user.createdAt,
  };
}

atlasRoutes.post("/auth/register", (req, res, next) => {
  void next;
  const body = parsedBody(req, res, registerSchema);
  if (!body) return;
  try {
    const created = store.createUser(body);
    res.status(201).json({
      success: true,
      data: {
        sessionToken: tokenPayload(created.user.id),
        user: publicUserShape(created.user),
        account: created.account,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_EXISTS") {
      res.status(409).json({ success: false, error: { code: "EMAIL_EXISTS", message: "An account already exists for this email." } });
      return;
    }
    next(error);
  }
});

atlasRoutes.post("/auth/login", (req, res, next) => {
  void next;
  const body = parsedBody(req, res, loginSchema);
  if (!body) return;
  const user = store.findUserByEmail(body.email);
  if (!user || !store.verifyPassword(body.password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ success: false, error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." } });
    return;
  }
  const account = store.getAccount(user.id);
  res.json({ success: true, data: { sessionToken: tokenPayload(user.id), user: publicUserShape(user), account } });
});

atlasRoutes.get("/me", customerUser, (req, res) => {
  const user = res.locals.atlasUser as Parameters<typeof publicUserShape>[0];
  const account = store.getAccount(user.id);
  res.json({
    success: true,
    data: {
      user: publicUserShape(user),
      account,
      ledger: store.getLedger(user.id),
      payouts: store.getPayouts(user.id),
    },
  });
});

atlasRoutes.post("/security/passkey/register/options", customerUser, async (req, res) => {
  const user = res.locals.atlasUser as { id: string; name: string; email: string };
  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: user.email,
    userDisplayName: user.name,
    attestationType: "none",
    excludeCredentials: (passkeys.get(user.id) ?? []).map((credential) => ({
      id: credential.credentialID,
      type: "public-key" as const,
      transports: credential.transports,
    })),
  });
  passkeyChallenges.set(user.id, options.challenge);
  res.json({ success: true, data: options });
});

atlasRoutes.post("/security/passkey/register/verify", customerUser, async (req, res, next) => {
  const user = res.locals.atlasUser as { id: string };
  const expectedChallenge = passkeyChallenges.get(user.id);
  if (!expectedChallenge) {
    res.status(400).json({ success: false, error: { code: "CHALLENGE_MISSING", message: "Start passkey registration first." } });
    return;
  }
  try {
    const verification = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    }) as VerifiedRegistrationResponse;
    if (!verification.verified || !verification.registrationInfo) throw new Error("PASSKEY_NOT_VERIFIED");
    const { credential } = verification.registrationInfo;
    const credentials = passkeys.get(user.id) ?? [];
    credentials.push({
      credentialID: credential.id,
      credentialPublicKey: Buffer.from(credential.publicKey).toString("base64url"),
      counter: credential.counter,
      transports: req.body.response?.transports as AuthenticatorTransport[] | undefined,
    });
    passkeys.set(user.id, credentials);
    passkeyChallenges.delete(user.id);
    res.json({ success: true, data: { verified: true, credentialID: credential.id } });
  } catch (error) {
    next(error);
  }
});

atlasRoutes.post("/security/passkey/authenticate/options", customerUser, async (req, res) => {
  const user = res.locals.atlasUser as { id: string };
  const credentials = passkeys.get(user.id) ?? [];
  if (credentials.length === 0) {
    res.status(400).json({ success: false, error: { code: "PASSKEY_NOT_ENROLLED", message: "Enroll a fingerprint or device passkey first." } });
    return;
  }
  const options = await generateAuthenticationOptions({
    rpID,
    allowCredentials: credentials.map((credential) => ({
      id: credential.credentialID,
      type: "public-key" as const,
      transports: credential.transports,
    })),
    userVerification: "required",
  });
  passkeyChallenges.set(user.id, options.challenge);
  res.json({ success: true, data: options });
});

atlasRoutes.post("/security/passkey/authenticate/verify", customerUser, async (req, res, next) => {
  const user = res.locals.atlasUser as { id: string };
  const expectedChallenge = passkeyChallenges.get(user.id);
  const credential = (passkeys.get(user.id) ?? []).find((item) => item.credentialID === req.body?.id);
  if (!expectedChallenge || !credential) {
    res.status(400).json({ success: false, error: { code: "PASSKEY_NOT_VERIFIED", message: "Passkey challenge or credential not found." } });
    return;
  }
  try {
    const verification = await verifyAuthenticationResponse({
      response: req.body,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: credential.credentialID,
        publicKey: Buffer.from(credential.credentialPublicKey, "base64url"),
        counter: credential.counter,
        transports: credential.transports,
      },
    }) as VerifiedAuthenticationResponse;
    if (!verification.verified) throw new Error("PASSKEY_NOT_VERIFIED");
    credential.counter = verification.authenticationInfo.newCounter;
    passkeyChallenges.delete(user.id);
    res.json({ success: true, data: { verified: true } });
  } catch (error) {
    next(error);
  }
});

atlasRoutes.post("/security/face/capture", customerUser, (req, res) => {
  const user = res.locals.atlasUser as { id: string };
  const imageData = typeof req.body.imageData === "string" ? req.body.imageData : "";
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(imageData) || imageData.length > 1_500_000) {
    res.status(400).json({ success: false, error: { code: "FACE_CAPTURE_INVALID", message: "A valid in-browser JPEG capture is required." } });
    return;
  }
  faceVerifications.set(user.id, { status: "captured", capturedAt: new Date().toISOString() });
  res.status(201).json({ success: true, data: { status: "captured", provider: "local-capture-only", imageStoredByServer: false } });
});

atlasRoutes.post("/qr/intents", customerUser, async (req, res, next) => {
  const user = res.locals.atlasUser as { id: string; accountId?: string };
  const body = z.object({ merchantName: z.string().trim().min(2).max(80), amountMinor: z.number().int().positive().max(100_000_000) }).safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Merchant name and amountMinor are required." } });
    return;
  }
  const intentId = `ATLAS-QR-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
  const intent = { id: intentId, merchantName: body.data.merchantName, amountMinor: body.data.amountMinor, currency: "NGN", status: "pending" as const, createdAt: new Date().toISOString() };
  qrIntents.set(intentId, intent);
  const paymentPayload = `atlas://pay/${intentId}?amount=${body.data.amountMinor}&merchant=${encodeURIComponent(body.data.merchantName)}`;
  try {
    const qrDataUrl = await QRCode.toDataURL(paymentPayload, { width: 320, margin: 2 });
    res.status(201).json({ success: true, data: { ...intent, qrDataUrl, paymentPayload } });
  } catch (error) {
    next(error);
  }
});

atlasRoutes.post("/qr/intents/:intentId/pay", customerUser, (req, res) => {
  const user = res.locals.atlasUser as { id: string };
  const intent = qrIntents.get(req.params.intentId ?? "");
  if (!intent) {
    res.status(404).json({ success: false, error: { code: "QR_INTENT_NOT_FOUND", message: "QR payment intent was not found." } });
    return;
  }
  if (intent.status === "paid") {
    res.status(409).json({ success: false, error: { code: "QR_INTENT_ALREADY_PAID", message: "This QR payment was already completed." } });
    return;
  }
  try {
    const payout = store.createPayout({
      userId: user.id,
      recipientName: intent.merchantName,
      bankName: "Atlas QR Sandbox Merchant",
      destinationAccountLastFour: "9999",
      amountMinor: intent.amountMinor,
      idempotencyKey: `qr-${intent.id}`,
    });
    intent.status = "paid";
    res.json({ success: true, data: { intent, payout } });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_FUNDS") {
      res.status(422).json({ success: false, error: { code: "INSUFFICIENT_FUNDS", message: "Available sandbox balance is too low." } });
      return;
    }
    res.status(409).json({ success: false, error: { code: "QR_PAYMENT_FAILED", message: "QR payment could not be completed." } });
  }
});

atlasRoutes.post("/sandbox/deposit", customerUser, (req, res, next) => {
  const user = res.locals.atlasUser as { id: string };
  const idempotencyKey = req.header("idempotency-key")?.trim();
  const amountMinor = Number(req.body.amountMinor);
  if (!idempotencyKey || !/^[A-Za-z0-9_-]{8,128}$/.test(idempotencyKey) || !Number.isInteger(amountMinor) || amountMinor <= 0) {
    res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Provide an amountMinor integer and Idempotency-Key header." } });
    return;
  }
  try {
    const result = store.createSandboxDeposit({ userId: user.id, amountMinor, idempotencyKey });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

atlasRoutes.post("/payouts", customerUser, (req, res, next) => {
  const user = res.locals.atlasUser as { id: string };
  const body = parsedBody(req, res, payoutSchema);
  if (!body) return;
  const idempotencyKey = req.header("idempotency-key")?.trim();
  if (!idempotencyKey || !/^[A-Za-z0-9_-]{8,128}$/.test(idempotencyKey)) {
    res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Provide a valid Idempotency-Key header." } });
    return;
  }
  try {
    const payout = store.createPayout({ userId: user.id, ...body, idempotencyKey });
    res.status(201).json({ success: true, data: payout });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_FUNDS") {
      res.status(422).json({ success: false, error: { code: "INSUFFICIENT_FUNDS", message: "The available balance is lower than the payout amount." } });
      return;
    }
    next(error);
  }
});

atlasRoutes.get("/admin/summary", adminUser, (_req, res) => {
  res.json({ success: true, data: store.summary() });
});

atlasRoutes.get("/admin/payouts", adminUser, (_req, res) => {
  res.json({ success: true, data: store.getPayouts() });
});

atlasRoutes.post("/admin/payouts/:payoutId/review", adminUser, (req, res, next) => {
  const reviewSchema = z.object({ status: z.enum(["approved", "rejected"]) });
  const body = parsedBody(req, res, reviewSchema);
  if (!body) return;
  try {
    const payoutId = req.params.payoutId;
    if (!payoutId) {
      res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Payout ID is required." } });
      return;
    }
    const payout = store.reviewPayout(payoutId, body.status);
    res.json({ success: true, data: payout });
  } catch (error) {
    if (error instanceof Error) {
      const status = error.message === "PAYOUT_NOT_FOUND" ? 404 : 409;
      res.status(status).json({ success: false, error: { code: error.message, message: "Payout could not be reviewed." } });
      return;
    }
    next(error);
  }
});
