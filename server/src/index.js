import "dotenv/config";
import { createServer } from "node:http";
import { createApp } from "./app.js";
import {
  connectToMongoDB,
  disconnectFromMongoDB,
} from "./database/connection.db.js";
import { loadConfig } from "./config/env.js";

async function startServer() {
  const config = loadConfig();
  await connectToMongoDB(config.mongodbUri);

  const server = createServer(createApp(config));
  try {
    await new Promise((resolve, reject) => {
      const onError = (error) => {
        server.off("listening", onListening);
        reject(error);
      };
      const onListening = () => {
        server.off("error", onError);
        resolve();
      };

      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(config.port);
    });
  } catch (error) {
    await disconnectFromMongoDB();
    throw error;
  }

  console.info(`Server listening on port ${config.port}.`);

  let isShuttingDown = false;
  const shutdown = (signal) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    console.info(`${signal} received; shutting down.`);

    server.close(async (serverError) => {
      if (serverError) {
        console.error("HTTP server shutdown failed:", serverError);
        process.exitCode = 1;
      }

      try {
        await disconnectFromMongoDB();
      } catch (error) {
        console.error("MongoDB shutdown failed:", error);
        process.exitCode = 1;
      }
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exitCode = 1;
});
