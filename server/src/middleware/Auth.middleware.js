import { Types } from "mongoose";
import { User } from "../models/User.model.js";
import { AUTH_COOKIE_NAME, verifyAccessToken } from "../utilities/Auth.utils.js";

export function createRequireAuth(jwtSecret) {
  return function requireAuth(req, res, next) {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: { message: "Authentication required." } });
    }

    try {
      const payload = verifyAccessToken(token, jwtSecret);
      if (!Types.ObjectId.isValid(payload.sub)) {
        return res.status(401).json({ error: { message: "Invalid authentication token." } });
      }

      User.findById(payload.sub)
        .select("-passwordHash")
        .then((user) => {
          if (!user) {
            return res.status(401).json({ error: { message: "Account no longer exists." } });
          }
          req.user = user;
          next();
        })
        .catch(next);
    } catch {
      return res.status(401).json({ error: { message: "Invalid or expired authentication token." } });
    }
  };
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: { message: "Insufficient permissions." } });
    }
    next();
  };
}
