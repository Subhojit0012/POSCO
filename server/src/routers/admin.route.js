import { Router } from "express";
import { Types } from "mongoose";
import { User } from "../models/User.model.js";
import {
  createRequireAuth,
  requireRole,
} from "../middleware/Auth.middleware.js";

export function createAdminRouter({ jwtSecret }) {
  const router = Router();

  // authorization
  router.use(createRequireAuth(jwtSecret), requireRole("admin"));

  router.get("/users", async (_req, res, next) => {
    try {
      const users = await User.find()
        .select("-passwordHash")
        .sort({ createdAt: -1 });
      res.json({ users });
    } catch (error) {
      next(error);
    }
  });

  // update
  router.patch("/users/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: { message: "Invalid user id." } });
      }
      const { role } = req.body ?? {};
      if (!["user", "admin"].includes(role)) {
        return res
          .status(400)
          .json({ error: { message: "Role must be user or admin." } });
      }
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { role },
        { returnDocument: "after", runValidators: true },
      ).select("-passwordHash");
      if (!user) {
        return res.status(404).json({ error: { message: "User not found." } });
      }
      res.json({ user });
    } catch (error) {
      next(error);
    }
  });

  // delete
  router.delete("/users/:id", async (req, res, next) => {
    try {
      if (!Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: { message: "Invalid user id." } });
      }
      if (req.params.id === req.user._id.toString()) {
        return res
          .status(400)
          .json({
            error: {
              message: "Administrators cannot delete their own account.",
            },
          });
      }
      const user = await User.findByIdAndDelete(req.params.id);
      if (!user) {
        return res.status(404).json({ error: { message: "User not found." } });
      }
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
