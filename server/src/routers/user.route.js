import { Router } from "express";
import { Types } from "mongoose";
import { Property } from "../models/Property.model.js";
import { createRequireAuth } from "../middleware/Auth.middleware.js";

export function createUserRouter({ jwtSecret }) {
  const router = Router();
  router.use(createRequireAuth(jwtSecret));

  router.get("/me", (req, res) => {
    res.json({ user: req.user });
  });

  router.patch("/me", async (req, res, next) => {
    try {
      const { name } = req.body ?? {};
      if (typeof name !== "string" || !name.trim()) {
        return res
          .status(400)
          .json({ error: { message: "Name must be a non-empty string." } });
      }
      req.user.name = name.trim();
      await req.user.save();
      res.json({ user: req.user });
    } catch (error) {
      next(error);
    }
  });

  router.get("/me/favorites", async (req, res, next) => {
    try {
      await req.user.populate("favorites");
      res.json({ favorites: req.user.favorites });
    } catch (error) {
      next(error);
    }
  });

  router.put("/me/favorites/:id", async (req, res, next) => {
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
      if (
        !req.user.favorites.some(
          (id) => id.toString() === property._id.toString(),
        )
      ) {
        req.user.favorites.push(property._id);
        await req.user.save();
      }
      await req.user.populate("favorites");
      res.json({ favorites: req.user.favorites });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/me/favorites/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res
          .status(400)
          .json({ error: { message: "Invalid property id." } });
      }
      req.user.favorites = req.user.favorites.filter(
        (id) => id.toString() !== req.params.id,
      );
      await req.user.save();
      await req.user.populate("favorites");
      res.json({ favorites: req.user.favorites });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
