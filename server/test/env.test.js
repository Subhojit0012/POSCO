import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../src/config/env.js";

const cloudinaryEnv = {
  CLOUDINARY_CLOUD_NAME: "test-cloud",
  CLOUDINARY_API_KEY: "test-api-key",
  CLOUDINARY_API_SECRET: "test-api-secret",
};

test("loads required configuration and defaults", () => {
  assert.deepEqual(
    loadConfig({
      MONGODB_URI: " mongodb://localhost/real-estate ",
      JWT_SECRET: "test-secret-that-is-at-least-32-characters",
      ...cloudinaryEnv,
    }),
    {
      mongodbUri: "mongodb://localhost/real-estate",
      port: 3000,
      clientOrigin: "http://localhost:5173",
      jwtSecret: "test-secret-that-is-at-least-32-characters",
      cloudinaryConfig: {
        cloudName: "test-cloud",
        apiKey: "test-api-key",
        apiSecret: "test-api-secret",
      },
      nodeEnv: "development",
    },
  );
});

test("rejects a missing MongoDB URI", () => {
  assert.throws(
    () =>
      loadConfig({
        JWT_SECRET: "test-secret-that-is-at-least-32-characters",
        ...cloudinaryEnv,
      }),
    /MONGODB_URI is required/,
  );
});

test("rejects an invalid port", () => {
  assert.throws(
    () => loadConfig({
      MONGODB_URI: "mongodb://localhost/test",
      JWT_SECRET: "test-secret-that-is-at-least-32-characters",
      ...cloudinaryEnv,
      PORT: "70000",
    }),
    /PORT must be an integer/,
  );
});

test("accepts only an HTTP or HTTPS origin", () => {
  assert.throws(
    () =>
      loadConfig({
        MONGODB_URI: "mongodb://localhost/test",
        JWT_SECRET: "test-secret-that-is-at-least-32-characters",
        ...cloudinaryEnv,
        CLIENT_ORIGIN: "https://example.com/app",
      }),
    /CLIENT_ORIGIN must be a valid HTTP or HTTPS origin/,
  );
});

test("rejects a short JWT secret", () => {
  assert.throws(
    () =>
      loadConfig({
        MONGODB_URI: "mongodb://localhost/test",
        JWT_SECRET: "too-short",
        ...cloudinaryEnv,
      }),
    /JWT_SECRET must be at least 32 characters/,
  );
});

test("requires all Cloudinary credentials", () => {
  assert.throws(
    () =>
      loadConfig({
        MONGODB_URI: "mongodb://localhost/test",
        JWT_SECRET: "test-secret-that-is-at-least-32-characters",
      }),
    /CLOUDINARY_CLOUD_NAME is required/,
  );
});
