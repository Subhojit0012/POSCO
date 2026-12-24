export const MAX_PROPERTY_IMAGES = 5;
export const MAX_PROPERTY_IMAGE_SIZE = 10 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function invalidImage(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function cloudinaryFailure(message, cause) {
  const error = new Error(message, { cause });
  error.statusCode = 502;
  return error;
}

function isSupportedImage(file) {
  const { buffer, mimetype, size } = file;
  if (!allowedMimeTypes.has(mimetype)) {
    return false;
  }
  if (
    !Buffer.isBuffer(buffer) ||
    buffer.length > MAX_PROPERTY_IMAGE_SIZE ||
    size > MAX_PROPERTY_IMAGE_SIZE
  ) {
    return false;
  }

  if (mimetype === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }
  if (mimetype === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(
          Buffer.from([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
          ]),
        )
    );
  }
  return (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

function uploadImage(file, cloudinary) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "property-images",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      },
      (error, result) => {
        if (error) {
          reject(cloudinaryFailure("Cloudinary image upload failed.", error));
          return;
        }
        if (!result?.secure_url || !result.public_id) {
          reject(cloudinaryFailure("Cloudinary returned incomplete image metadata."));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    uploadStream.on("error", (error) => {
      reject(cloudinaryFailure("Cloudinary image upload failed.", error));
    });
    uploadStream.end(file.buffer);
  });
}

export async function uploadPropertyImages(files, cloudinary) {
  if (
    !Array.isArray(files) ||
    files.length < 1 ||
    files.length > MAX_PROPERTY_IMAGES
  ) {
    throw invalidImage("Upload between 1 and 5 images.");
  }
  if (files.some((file) => !isSupportedImage(file))) {
    throw invalidImage(
      "Images must be valid JPG, PNG, or WebP files up to 10 MB.",
    );
  }

  const uploadedImages = [];
  try {
    for (const file of files) {
      uploadedImages.push(await uploadImage(file, cloudinary));
    }
    return uploadedImages;
  } catch (error) {
    try {
      await deleteCloudinaryImages(
        uploadedImages.map((image) => image.publicId),
        cloudinary,
      );
    } catch (cleanupError) {
      console.error(
        "Failed to roll back partially uploaded property images:",
        cleanupError,
      );
    }
    throw error;
  }
}

export async function deleteCloudinaryImages(publicIds, cloudinary) {
  for (const publicId of publicIds) {
    let result;
    try {
      result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
      });
    } catch (error) {
      throw cloudinaryFailure("Failed to delete a property image from Cloudinary.", error);
    }
    if (!["ok", "not found"].includes(result?.result)) {
      throw cloudinaryFailure("Cloudinary did not confirm property image deletion.");
    }
  }
}

export async function deleteRemovedPropertyImages(
  existingImages,
  updatedImages,
  cloudinary,
) {
  const retainedPublicIds = new Set(
    updatedImages.map((image) => image.publicId),
  );
  const removedPublicIds = existingImages
    .filter((image) => !retainedPublicIds.has(image.publicId))
    .map((image) => image.publicId);
  await deleteCloudinaryImages(removedPublicIds, cloudinary);
}
