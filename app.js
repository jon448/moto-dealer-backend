import "dotenv/config";
import cors from "cors";
import express from "express";
import { pool } from "./config/database.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { motorModel } from "./models/motorModel.js";
import { userModel } from "./models/userModel.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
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
  users = userModel,
  checkDatabase = () => pool.query("SELECT 1"),
} = {}) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors(createCorsOptions()));
  app.use(express.json({ limit: "10kb" }));

  app.get("/", (req, res) => {
    res.type("html").send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Moto Dealer API</title>
  </head>
  <body>
    <main>
      <h1>Moto Dealer API</h1>
      <p>Backend API untuk katalog motor.</p>
      <h2>Endpoint</h2>
      <ul>
        <li><a href="/api/health">Status API dan database</a> <code>GET /api/health</code></li>
        <li>Pendaftaran akun <code>POST /api/auth/register</code></li>
        <li><a href="/api/motors">Daftar motor</a> <code>GET /api/motors</code></li>
      </ul>
      <p>Endpoint lainnya: <code>/api/motors/:id</code> untuk detail, ubah, atau hapus data motor.</p>
    </main>
  </body>
</html>`);
  });

  app.get("/api/health", async (req, res, next) => {
    try {
      await checkDatabase();
      return res.status(200).json({ status: "ok", database: "connected" });
    } catch (error) {
      return next(error);
    }
  });

  app.use("/api/auth", createAuthRoutes(users));
  app.use("/api/motors", createMotorRoutes(motors));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};

export default createApp();
