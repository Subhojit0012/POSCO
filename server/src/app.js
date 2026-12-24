import cors from "cors";
import cookieParser from "cookie-parser";
import { v2 as cloudinary } from "cloudinary";
import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import { createAuthRouter } from "./routers/auth.route.js";
import { createUserRouter } from "./routers/user.route.js";
import { createPropertyRouter } from "./routers/property.route.js";
import { createAdminRouter } from "./routers/admin.route.js";

export function createApp({
  clientOrigin,
  nodeEnv,
  jwtSecret,
  cloudinaryConfig,
  cloudinaryClient = cloudinary,
}) {
  const app = express();

  if (cloudinaryConfig) {
    cloudinaryClient.config({
      cloud_name: cloudinaryConfig.cloudName,
      api_key: cloudinaryConfig.apiKey,
      api_secret: cloudinaryConfig.apiSecret,
    });
  }

  app.use(cors({ origin: clientOrigin, credentials: true }));
  app.use(morgan(nodeEnv === "production" ? "combined" : "dev"));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  // health check
  app.get("/api/health", (_req, res) => {
    const isDatabaseConnected = mongoose.connection.readyState === 1;
    res.status(isDatabaseConnected ? 200 : 503).json({
      status: isDatabaseConnected ? "ok" : "unavailable",
      database: isDatabaseConnected ? "connected" : "disconnected",
    });
  });

  app.use("/api", createAuthRouter({ jwtSecret, nodeEnv }));
  app.use("/api/users", createUserRouter({ jwtSecret }));
  app.use(
    "/api",
    createPropertyRouter({ jwtSecret, cloudinary: cloudinaryClient }),
  );
  app.use("/api/admin", createAdminRouter({ jwtSecret }));

  app.use((_req, res) => {
    res.status(404).json({ error: { message: "Not found." } });
  });

  // error handeling
  app.use((error, _req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }

    const requestedStatus = error.statusCode ?? error.status;
    const statusCode =
      Number.isInteger(requestedStatus) &&
      requestedStatus >= 400 &&
      requestedStatus < 600
        ? requestedStatus
        : 500;

    if (statusCode >= 500) {
      console.error(error);
    }

    const message =
      statusCode >= 500 && nodeEnv === "production"
        ? "Internal server error."
        : error.message;

    res.status(statusCode).json({
      error: { message: message || "Internal server error." },
    });
  });

  return app;
}
