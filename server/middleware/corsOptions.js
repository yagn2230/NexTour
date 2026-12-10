const normalizeOrigin = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    return ["http:", "https:"].includes(url.protocol) ? url.origin : "";
  } catch {
    return "";
  }
};

const isLocalDevelopmentOrigin = (origin) => {
  try {
    const url = new URL(origin);
    return url.protocol === "http:"
      && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  } catch {
    return false;
  }
};

const createCorsOptions = (env = process.env) => {
  const isProduction = env.NODE_ENV === "production";
  const configuredOrigins = [
    ...(env.CLIENT_URL || "").split(","),
    ...(env.CORS_ORIGINS || "").split(","),
  ].map(normalizeOrigin).filter(Boolean);
  const allowedOrigins = new Set(configuredOrigins);

  return {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
        return callback(null, true);
      }

      if (!isProduction && isLocalDevelopmentOrigin(origin)) {
        return callback(null, true);
      }

      const error = new Error("Origin is not allowed by CORS.");
      error.status = 403;
      return callback(error);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  };
};

module.exports = { createCorsOptions };
