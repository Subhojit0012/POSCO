import express from "express";
import http from "http";
import { propertyRouter } from "./routers/property.route";
import { userRouter } from "./routers/user.route";
import "dotenv/config";

import {
  connectToMongoDB,
  disconnectFromMongoDB,
} from "./database/connection.db";

const app = express();

app.use(express.json());

app.use(/* use auth middleware */);

app.use("/user", userRouter);
app.use("/admin", propertyRouter);

async(
  await connectToMongoDB()
    .then(() => {
      http.createServer();
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    }),
)();

