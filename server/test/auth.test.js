import assert from "node:assert/strict";
import test from "node:test";
import { Types } from "mongoose";
import {
  hashPassword,
  getAuthCookieOptions,
  signAccessToken,
  verifyPassword,
  verifyAccessToken,
} from "../src/utilities/Auth.utils.js";

test("hashes passwords and verifies only the matching password", async () => {
  const hash = await hashPassword("correct-password");

  assert.notEqual(hash, "correct-password");
  assert.equal(await verifyPassword("correct-password", hash), true);
  assert.equal(await verifyPassword("wrong-password", hash), false);
});

test("signs and verifies an access token with the user id and role", () => {
  const secret = "test-secret-that-is-at-least-32-characters";
  const user = { _id: new Types.ObjectId(), role: "admin" };
  const token = signAccessToken(user, secret);
  const payload = verifyAccessToken(token, secret);

  assert.equal(payload.sub, user._id.toString());
  assert.equal(payload.role, "admin");
});

test("rejects an access token signed with a different secret", () => {
  const user = { _id: new Types.ObjectId(), role: "user" };
  const token = signAccessToken(
    user,
    "test-secret-that-is-at-least-32-characters",
  );

  assert.throws(
    () =>
      verifyAccessToken(
        token,
        "other-secret-that-is-at-least-32-characters",
      ),
  );
});

test("configures auth cookies for local and cross-origin production frontends", () => {
  const developmentCookie = getAuthCookieOptions("development");
  const productionCookie = getAuthCookieOptions("production");

  assert.equal(developmentCookie.secure, false);
  assert.equal(developmentCookie.sameSite, "lax");
  assert.equal(productionCookie.secure, true);
  assert.equal(productionCookie.sameSite, "none");
  assert.equal(productionCookie.httpOnly, true);
});
