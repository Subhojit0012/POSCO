import { Router } from "express";
import multer from "multer";
import { Types } from "mongoose";
import { Property } from "../models/Property.model.js";
import {
  deleteCloudinaryImages,
  deleteRemovedPropertyImages,
  MAX_PROPERTY_IMAGE_SIZE,
  MAX_PROPERTY_IMAGES,
  uploadPropertyImages,
} from "../utilities/PropertyImages.utils.js";
import {
  createRequireAuth,
  requireRole,
} from "../middleware/Auth.middleware.js";

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PROPERTY_IMAGE_SIZE,
    files: MAX_PROPERTY_IMAGES,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error("Only JPG, PNG, and WebP images are allowed.");
      error.statusCode = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
});

export function createPropertyRouter({ jwtSecret, cloudinary }) {
  const router = Router();

  router.get("/properties", async (req, res, next) => {
    try {
      const filter = { status: "active" };
      const {
        propertyType,
        city,
        state,
        country,
        amenities,
        minPrice,
        maxPrice,
      } = req.query;

      if (propertyType) filter.propertyType = propertyType;
      if (city)
        filter["address.city"] = new RegExp(escapeRegex(city), "i");
      if (state)
        filter["address.state"] = new RegExp(escapeRegex(state), "i");
      if (country)
        filter["address.country"] = new RegExp(escapeRegex(country), "i");
      if (amenities)
        filter.amenities = {
          $all: String(amenities)
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        };
      if (minPrice || maxPrice) {
        filter.price = {};
        const minimum = minPrice === undefined ? undefined : Number(minPrice);
        const maximum = maxPrice === undefined ? undefined : Number(maxPrice);
        if (
          (minimum !== undefined && !Number.isFinite(minimum)) ||
          (maximum !== undefined && !Number.isFinite(maximum))
        ) {
          return res
            .status(400)
            .json({ error: { message: "Price filters must be numbers." } });
        }
        if (minimum !== undefined) filter.price.$gte = minimum;
        if (maximum !== undefined) filter.price.$lte = maximum;
      }

      const properties = await Property.find(filter).sort({ createdAt: -1 });
      res.json({ properties });
    } catch (error) {
      next(error);
    }
  });

  router.get("/properties/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res
          .status(400)
          .json({ error: { message: "Invalid property id." } });
      }
      const property = await Property.findOne({
        _id: req.params.id,
        status: "active",
      });
      if (!property) {
        return res
          .status(404)
          .json({ error: { message: "Property not found." } });
      }
      res.json({ property });
    } catch (error) {
      next(error);
    }
  });

  router.use(
    "/admin/properties",
    createRequireAuth(jwtSecret),
    requireRole("admin"),
  );

  router.post(
    "/admin/properties/images",
    (req, res, next) => {
      imageUpload.array("images", MAX_PROPERTY_IMAGES)(req, res, (error) => {
        if (error instanceof multer.MulterError) {
          const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
          res.status(statusCode).json({ error: { message: error.message } });
          return;
        }
        if (error) {
          next(error);
          return;
        }
        next();
      });
    },
    async (req, res, next) => {
      try {
        const files = req.files ?? [];
        if (files.length === 0) {
          return res
            .status(400)
            .json({ error: { message: "At least one image is required." } });
        }
        const images = await uploadPropertyImages(files, cloudinary);
        res.status(201).json({ images });
      } catch (error) {
        next(error);
      }
    },
  );

  router.get("/admin/properties", async (_req, res, next) => {
    try {
      const properties = await Property.find().sort({ createdAt: -1 });
      res.json({ properties });
    } catch (error) {
      next(error);
    }
  });

  router.post("/admin/properties", async (req, res, next) => {
    try {
      const property = await Property.create({
        ...req.body,
        createdBy: req.user._id,
      });
      res.status(201).json({ property });
    } catch (error) {
      next(error);
    }
  });

  router.get("/admin/properties/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res
          .status(400)
          .json({ error: { message: "Invalid property id." } });
      }
      const property = await Property.findById(req.params.id);
      if (!property) {
        return res
          .status(404)
          .json({ error: { message: "Property not found." } });
      }
      res.json({ property });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/admin/properties/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res
          .status(400)
          .json({ error: { message: "Invalid property id." } });
      }
      const updates = { ...req.body };
      delete updates.createdBy;
      delete updates._id;
      const previousProperty = await Property.findById(req.params.id);
      if (!previousProperty) {
        return res
          .status(404)
          .json({ error: { message: "Property not found." } });
      }
      const property = await Property.findByIdAndUpdate(
        req.params.id,
        updates,
        {
          new: true,
          runValidators: true,
        },
      );
      if (!property) {
        return res
          .status(404)
          .json({ error: { message: "Property not found." } });
      }
      if (updates.images !== undefined) {
        await deleteRemovedPropertyImages(
          previousProperty.images,
          property.images,
          cloudinary,
        );
      }
      res.json({ property });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/admin/properties/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res
          .status(400)
          .json({ error: { message: "Invalid property id." } });
      }
      const property = await Property.findByIdAndDelete(req.params.id);
      if (!property) {
        return res
          .status(404)
          .json({ error: { message: "Property not found." } });
      }
      await deleteCloudinaryImages(
        property.images.map((image) => image.publicId),
        cloudinary,
      );
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
