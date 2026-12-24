import assert from "node:assert/strict";
import { Writable } from "node:stream";
import test from "node:test";
import {
  deleteRemovedPropertyImages,
  MAX_PROPERTY_IMAGE_SIZE,
  uploadPropertyImages,
} from "../src/utilities/PropertyImages.utils.js";

function createImage(mimetype, buffer) {
  return { mimetype, buffer, size: buffer.length };
}

function createCloudinary({ failUploadNumber } = {}) {
  let uploadCount = 0;
  const uploadedIds = [];
  const deletedIds = [];
  const cloudinary = {
    uploader: {
      upload_stream(_options, callback) {
        uploadCount += 1;
        const uploadNumber = uploadCount;
        return new Writable({
          write(_chunk, _encoding, done) {
            done();
          },
          final(done) {
            if (uploadNumber === failUploadNumber) {
              callback(new Error("Cloudinary unavailable."));
            } else {
              const publicId = `property-images/${uploadNumber}`;
              uploadedIds.push(publicId);
              callback(null, {
                secure_url: `https://images.example/${uploadNumber}.webp`,
                public_id: publicId,
              });
            }
            done();
          },
        });
      },
      async destroy(publicId) {
        deletedIds.push(publicId);
        return { result: "ok" };
      },
    },
  };
  return { cloudinary, uploadedIds, deletedIds };
}

test("uploads valid JPG, PNG, and WebP images and returns Cloudinary metadata", async () => {
  const { cloudinary } = createCloudinary();
  const images = await uploadPropertyImages(
    [
      createImage("image/jpeg", Buffer.from([0xff, 0xd8, 0xff, 0x00])),
      createImage(
        "image/png",
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ),
      createImage(
        "image/webp",
        Buffer.from("RIFF____WEBP", "ascii"),
      ),
    ],
    cloudinary,
  );

  assert.deepEqual(images, [
    {
      url: "https://images.example/1.webp",
      publicId: "property-images/1",
    },
    {
      url: "https://images.example/2.webp",
      publicId: "property-images/2",
    },
    {
      url: "https://images.example/3.webp",
      publicId: "property-images/3",
    },
  ]);
});

test("rejects file contents that do not match an allowed image format", async () => {
  const { cloudinary, uploadedIds } = createCloudinary();

  await assert.rejects(
    uploadPropertyImages(
      [createImage("image/png", Buffer.from("not a PNG"))],
      cloudinary,
    ),
    { statusCode: 400 },
  );
  assert.deepEqual(uploadedIds, []);
});

test("rejects files larger than 10 MB before calling Cloudinary", async () => {
  const { cloudinary, uploadedIds } = createCloudinary();

  await assert.rejects(
    uploadPropertyImages(
      [
        createImage(
          "image/jpeg",
          Buffer.concat([
            Buffer.from([0xff, 0xd8, 0xff]),
            Buffer.alloc(MAX_PROPERTY_IMAGE_SIZE - 2),
          ]),
        ),
      ],
      cloudinary,
    ),
    { statusCode: 400 },
  );
  assert.deepEqual(uploadedIds, []);
});

test("rolls back images uploaded before a later Cloudinary failure", async () => {
  const { cloudinary, uploadedIds, deletedIds } = createCloudinary({
    failUploadNumber: 2,
  });

  await assert.rejects(
    uploadPropertyImages(
      [
        createImage("image/jpeg", Buffer.from([0xff, 0xd8, 0xff])),
        createImage("image/jpeg", Buffer.from([0xff, 0xd8, 0xff])),
      ],
      cloudinary,
    ),
    { statusCode: 502 },
  );
  assert.deepEqual(uploadedIds, ["property-images/1"]);
  assert.deepEqual(deletedIds, ["property-images/1"]);
});

test("deletes removed images but preserves retained image assets", async () => {
  const { cloudinary, deletedIds } = createCloudinary();

  await deleteRemovedPropertyImages(
    [{ publicId: "property-images/keep" }, { publicId: "property-images/remove" }],
    [{ publicId: "property-images/keep" }],
    cloudinary,
  );

  assert.deepEqual(deletedIds, ["property-images/remove"]);
});
