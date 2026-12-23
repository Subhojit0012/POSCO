import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../src/config/env.js";

test("loads required configuration and defaults", () => {
  assert.deepEqual(
    loadConfig({
      MONGODB_URI: " mongodb://localhost/real-estate ",
      JWT_SECRET: "test-secret-that-is-at-least-32-characters",
    }),
    {
      mongodbUri: "mongodb://localhost/real-estate",
      port: 3000,
      clientOrigin: "http://localhost:5173",
      jwtSecret: "test-secret-that-is-at-least-32-characters",
      nodeEnv: "development",
    },
  );
});

test("rejects a missing MongoDB URI", () => {
  assert.throws(
    () => loadConfig({ JWT_SECRET: "test-secret-that-is-at-least-32-characters" }),
    /MONGODB_URI is required/,
  );
});

test("rejects an invalid port", () => {
  assert.throws(
    () => loadConfig({
      MONGODB_URI: "mongodb://localhost/test",
      JWT_SECRET: "test-secret-that-is-at-least-32-characters",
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
      }),
    /JWT_SECRET must be at least 32 characters/,
  );
});
