import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import { createApp } from "../src/app.js";

test("reports database readiness and allows the configured credentialed origin", async (t) => {
  const clientOrigin = "http://localhost:5173";
  const server = createServer(
    createApp({ clientOrigin, nodeEnv: "test" }),
  );

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, resolve);
  });
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`, {
    headers: { Origin: clientOrigin },
  });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    status: "unavailable",
    database: "disconnected",
  });
  assert.equal(response.headers.get("access-control-allow-origin"), clientOrigin);
  assert.equal(response.headers.get("access-control-allow-credentials"), "true");
});

test("returns JSON errors for malformed requests and unknown routes", async (t) => {
  const server = createServer(
    createApp({
      clientOrigin: "http://localhost:5173",
      nodeEnv: "test",
    }),
  );

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, resolve);
  });
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const malformedResponse = await fetch(`${baseUrl}/api/missing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });

  assert.equal(malformedResponse.status, 400);
  assert.equal(typeof (await malformedResponse.json()).error.message, "string");

  const response = await fetch(`${baseUrl}/api/missing`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    error: { message: "Not found." },
  });
});
