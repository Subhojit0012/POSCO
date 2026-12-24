import assert from "node:assert/strict";
import test from "node:test";
import { Types } from "mongoose";
import { Property } from "../src/models/Property.model.js";
import { User } from "../src/models/User.model.js";

test("user schema normalizes email and defaults to the user role", async () => {
  const user = new User({
    name: "A User",
    email: "BUYER@EXAMPLE.COM",
    passwordHash: "hashed-password",
  });

  await user.validate();
  assert.equal(user.email, "buyer@example.com");
  assert.equal(user.role, "user");
  assert.deepEqual(user.favorites, []);
  assert.equal(User.schema.path("passwordHash").options.select, false);
});

test("user schema rejects roles outside user and admin", async () => {
  const user = new User({
    name: "A User",
    email: "buyer@example.com",
    passwordHash: "hashed-password",
    role: "seller",
  });

  await assert.rejects(user.validate(), { name: "ValidationError" });
});

test("property schema validates embedded listing data and defaults active", async () => {
  const property = new Property({
    createdBy: new Types.ObjectId(),
    propertyName: "City apartment",
    description: "A sample listing.",
    price: 250000,
    propertyType: "apartment",
    address: {
      city: "Pune",
      state: "Maharashtra",
      country: "India",
    },
    contact: {
      name: "Listing Contact",
      email: "CONTACT@EXAMPLE.COM",
    },
  });

  await property.validate();
  assert.equal(property.status, "active");
  assert.equal(property.contact.email, "contact@example.com");
  assert.deepEqual(property.amenities, []);
  assert.deepEqual(property.images, []);
});

test("property schema rejects unsupported property types", async () => {
  const property = new Property({
    createdBy: new Types.ObjectId(),
    propertyName: "City apartment",
    description: "A sample listing.",
    price: 250000,
    propertyType: "flat",
    address: {
      city: "Pune",
      state: "Maharashtra",
      country: "India",
    },
    contact: {
      name: "Listing Contact",
      email: "contact@example.com",
    },
  });

  await assert.rejects(property.validate(), { name: "ValidationError" });
});

test("property schema rejects more than five images", async () => {
  const property = new Property({
    createdBy: new Types.ObjectId(),
    propertyName: "City apartment",
    description: "A sample listing.",
    price: 250000,
    propertyType: "apartment",
    address: {
      city: "Pune",
      state: "Maharashtra",
      country: "India",
    },
    images: Array.from({ length: 6 }, (_, index) => ({
      url: `https://example.com/${index}.jpg`,
      publicId: `property-images/${index}`,
    })),
    contact: {
      name: "Listing Contact",
      email: "contact@example.com",
    },
  });

  await assert.rejects(property.validate(), { name: "ValidationError" });
});
