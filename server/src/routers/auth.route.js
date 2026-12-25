import { Router } from "express";
import { User } from "../models/User.model.js";
import { createRequireAuth } from "../middleware/Auth.middleware.js";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  hashPassword,
  signAccessToken,
  verifyPassword,
} from "../utilities/Auth.utils.js";

export function createAuthRouter({ jwtSecret, nodeEnv }) {
  const router = Router();
  const requireAuth = createRequireAuth(jwtSecret);

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    favorites: user.favorites,
  };
}

  router.post("/auth/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};

    //credentials validation
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: { message: "Name is required." } });
    }
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ error: { message: "Email is required." } });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ error: { message: "Password must be at least 8 characters." } });
    }

    // check existing user
    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: { message: "An account already exists for this email." } });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim(),
      passwordHash: await hashPassword(password),
      role: "user",
    });

    // sign token
    const token = signAccessToken(user, jwtSecret);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions(nodeEnv));

    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: { message: "An account already exists for this email." } });
    }
    next(error);
  }
});

  router.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: { message: "Email and password are required." } });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ error: { message: "Invalid email or password." } });
    }

    const token = signAccessToken(user, jwtSecret);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions(nodeEnv));
    return res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

  router.post("/auth/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: nodeEnv === "production",
    sameSite: nodeEnv === "production" ? "none" : "lax",
    path: "/",
  });
  res.status(204).end();
});

  router.get("/auth/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

  return router;
}
