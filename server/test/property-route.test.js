import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import { createApp } from "../src/app.js";
import { Property } from "../src/models/Property.model.js";

async function startServer(t) {
  const server = createServer(
    createApp({
      clientOrigin: "http://localhost:5173",
      nodeEnv: "test",
      jwtSecret: "test-secret-that-is-at-least-32-characters",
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
  return `http://127.0.0.1:${server.address().port}`;
}

test("public property listing uses query parameters for literal location and other filters", async (t) => {
  const originalFind = Property.find;
  const properties = [{ _id: "property-1" }];
  Property.find = (filter) => {
    assert.equal(filter.status, "active");
    assert.equal(filter.propertyType, "apartment");
    assert.equal(filter["address.city"].toString(), "/New York/i");
    assert.equal(filter["address.state"].toString(), "/N\\.Y\\./i");
    assert.equal(filter["address.country"].toString(), "/United States/i");
    assert.deepEqual(filter.amenities, { $all: ["pool", "gym"] });
    assert.deepEqual(filter.price, { $gte: 0, $lte: 500000 });
    return {
      sort: async (sort) => {
        assert.deepEqual(sort, { createdAt: -1 });
        return properties;
      },
    };
  };
  t.after(() => {
    Property.find = originalFind;
  });

  const baseUrl = await startServer(t);
  const response = await fetch(
    `${baseUrl}/api/properties?city=New%20York&state=N.Y.&country=United%20States&propertyType=apartment&amenities=pool%2C%20gym&minPrice=0&maxPrice=500000`,
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { properties });
});

test("public property listing rejects invalid price query parameters", async (t) => {
  const originalFind = Property.find;
  Property.find = () => {
    assert.fail("Invalid filters must be rejected before querying properties.");
  };
  t.after(() => {
    Property.find = originalFind;
  });

  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/api/properties?minPrice=not-a-price`);

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    error: { message: "Price filters must be numbers." },
  });
});
