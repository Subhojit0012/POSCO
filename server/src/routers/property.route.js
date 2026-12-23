import { Router } from "express";
import { Types } from "mongoose";
import { Property } from "../models/Property.model.js";
import {
  createRequireAuth,
  requireRole,
} from "../middleware/Auth.middleware.js";

export function createPropertyRouter({ jwtSecret }) {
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
      } = req.body;

      if (propertyType) filter.propertyType = propertyType;
      if (city) filter["address.city"] = new RegExp(String(city), "i");
      if (state) filter["address.state"] = new RegExp(String(state), "i");
      if (country) filter["address.country"] = new RegExp(String(country), "i");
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
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
