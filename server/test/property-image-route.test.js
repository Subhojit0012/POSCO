import assert from "node:assert/strict";
import { createServer } from "node:http";
import { Writable } from "node:stream";
import test from "node:test";
import { Types } from "mongoose";
import { createApp } from "../src/app.js";
import { AUTH_COOKIE_NAME, signAccessToken } from "../src/utilities/Auth.utils.js";
import { User } from "../src/models/User.model.js";

test("admin image endpoint validates role, image count, and upload response", async (t) => {
  const userId = new Types.ObjectId();
  let role = "admin";
  let uploadNumber = 0;
  const originalFindById = User.findById;
  User.findById = () => ({
    select: async () => ({ _id: userId, role }),
  });
  t.after(() => {
    User.findById = originalFindById;
  });

  const cloudinary = {
    uploader: {
      upload_stream(_options, callback) {
        uploadNumber += 1;
        return new Writable({
          write(_chunk, _encoding, done) {
            done();
          },
          final(done) {
            callback(null, {
              secure_url: `https://images.example/${uploadNumber}.jpg`,
              public_id: `property-images/${uploadNumber}`,
            });
            done();
          },
        });
      },
      async destroy() {
        return { result: "ok" };
      },
    },
  };
  const server = createServer(
    createApp({
      clientOrigin: "http://localhost:5173",
      nodeEnv: "test",
      jwtSecret: "test-secret-that-is-at-least-32-characters",
      cloudinaryClient: cloudinary,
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

  const baseUrl = `http://127.0.0.1:${server.address().port}/api/admin/properties/images`;
  const token = signAccessToken(
    { _id: userId, role: "admin" },
    "test-secret-that-is-at-least-32-characters",
  );
  const cookie = `${AUTH_COOKIE_NAME}=${token}`;
  const validImage = new Blob([Buffer.from([0xff, 0xd8, 0xff, 0x00])], {
    type: "image/jpeg",
  });
  const form = new FormData();
  form.append("images", validImage, "home.jpg");

  const uploadResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { Cookie: cookie },
    body: form,
  });
  assert.equal(uploadResponse.status, 201);
  assert.deepEqual(await uploadResponse.json(), {
    images: [
      {
        url: "https://images.example/1.jpg",
        publicId: "property-images/1",
      },
    ],
  });

  const tooManyImages = new FormData();
  for (let index = 0; index < 6; index += 1) {
    tooManyImages.append("images", validImage, `home-${index}.jpg`);
  }
  const limitResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { Cookie: cookie },
    body: tooManyImages,
  });
  assert.equal(limitResponse.status, 400);

  role = "user";
  const forbiddenResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { Cookie: cookie },
    body: form,
  });
  assert.equal(forbiddenResponse.status, 403);
});
