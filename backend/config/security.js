const MIN_JWT_SECRET_LENGTH = 32;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (
    !secret ||
    secret.length < MIN_JWT_SECRET_LENGTH ||
    new Set(secret).size < 10 ||
    /replace-with|change-this-secret/i.test(secret)
  ) {
    throw new Error("JWT_SECRET must be a unique secret with at least 32 characters.");
  }
  return secret;
}

function getAllowedOrigins() {
  const configured = process.env.FRONTEND_ORIGINS;
  if (process.env.NODE_ENV === "production" && !configured) {
    throw new Error("FRONTEND_ORIGINS must be configured in production.");
  }
  const origins = (configured || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (origins.length === 0 || origins.includes("*")) {
    throw new Error("FRONTEND_ORIGINS must contain one or more exact origins.");
  }
  for (const origin of origins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Invalid frontend origin: ${origin}`);
    }
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.origin !== origin) {
      throw new Error(`Invalid frontend origin: ${origin}`);
    }
  }
  return origins;
}

module.exports = { getJwtSecret, getAllowedOrigins };
