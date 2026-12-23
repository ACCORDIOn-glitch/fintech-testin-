import pino from "pino";

const level = process.env.LOG_LEVEL ?? "info";

export const logger = pino({
  level,
  // Never serialize secrets even if accidentally attached to log objects.
  redact: {
    paths: [
      "apiKey",
      "googleApiKey",
      "GOOGLE_MAPS_API_KEY",
      "authorization",
      "headers.authorization",
      "private_key",
      "privateKey",
      "client_secret",
      "*.private_key",
    ],
    censor: "[REDACTED]",
  },
});
