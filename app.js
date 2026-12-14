import "dotenv/config";
import cors from "cors";
import express from "express";
import { pool } from "./config/database.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { motorModel } from "./models/motorModel.js";
import { createMotorRoutes } from "./routes/motorRoutes.js";

const createCorsOptions = () => {
  const configuredOrigins = (process.env.CORS_ORIGIN || "*")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configuredOrigins.includes("*")) {
    return { origin: "*" };
  }

  return {
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  };
};

export const createApp = ({
  motors = motorModel,
  checkDatabase = () => pool.query("SELECT 1"),
} = {}) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors(createCorsOptions()));
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", async (req, res, next) => {
    try {
      await checkDatabase();
      return res.status(200).json({ status: "ok", database: "connected" });
    } catch (error) {
      return next(error);
    }
  });

  app.use("/api/motors", createMotorRoutes(motors));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};

export default createApp();
