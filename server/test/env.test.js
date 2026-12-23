import assert from "node:assert/strict";
import test from "node:test";
import { loadConfig } from "../src/config/env.js";

test("loads required configuration and defaults", () => {
  assert.deepEqual(
    loadConfig({ MONGODB_URI: " mongodb://localhost/real-estate " }),
    {
      mongodbUri: "mongodb://localhost/real-estate",
      port: 3000,
      clientOrigin: "http://localhost:5173",
      nodeEnv: "development",
    },
  );
});

test("rejects a missing MongoDB URI", () => {
  assert.throws(() => loadConfig({}), /MONGODB_URI is required/);
});

test("rejects an invalid port", () => {
  assert.throws(
    () => loadConfig({ MONGODB_URI: "mongodb://localhost/test", PORT: "70000" }),
    /PORT must be an integer/,
  );
});

test("accepts only an HTTP or HTTPS origin", () => {
  assert.throws(
    () =>
      loadConfig({
        MONGODB_URI: "mongodb://localhost/test",
        CLIENT_ORIGIN: "https://example.com/app",
      }),
    /CLIENT_ORIGIN must be a valid HTTP or HTTPS origin/,
  );
});
