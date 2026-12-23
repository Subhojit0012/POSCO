const DEFAULT_PORT = 3000;
const DEFAULT_CLIENT_ORIGIN = "http://localhost:5173";

export function loadConfig(env = process.env) {
  const mongodbUri = env.MONGODB_URI?.trim();
  if (!mongodbUri) {
    throw new Error("MONGODB_URI is required.");
  }

  const jwtSecret = env.JWT_SECRET?.trim();
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters.");
  }

  const port = Number(env.PORT ?? DEFAULT_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  const configuredOrigin = env.CLIENT_ORIGIN ?? DEFAULT_CLIENT_ORIGIN;
  let clientOriginUrl;
  try {
    clientOriginUrl = new URL(configuredOrigin);
  } catch {
    throw new Error("CLIENT_ORIGIN must be a valid HTTP or HTTPS origin.");
  }

  if (
    !["http:", "https:"].includes(clientOriginUrl.protocol) ||
    clientOriginUrl.username ||
    clientOriginUrl.password ||
    clientOriginUrl.pathname !== "/" ||
    clientOriginUrl.search ||
    clientOriginUrl.hash
  ) {
    throw new Error("CLIENT_ORIGIN must be a valid HTTP or HTTPS origin.");
  }

  return {
    mongodbUri,
    port,
    clientOrigin: clientOriginUrl.origin,
    jwtSecret,
    nodeEnv: env.NODE_ENV ?? "development",
  };
}
