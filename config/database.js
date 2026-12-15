import mysql from "mysql2/promise";

const requiredEnvironment = ["DB_HOST", "DB_USER", "DB_NAME"];

const port = Number(process.env.DB_PORT || 3306);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("DB_PORT harus berupa angka antara 1 dan 65535.");
}

export const validateDatabaseEnvironment = () => {
  const missingEnvironment = requiredEnvironment.filter(
    (key) => !process.env[key]?.trim(),
  );
  if (missingEnvironment.length > 0) {
    throw new Error(
      `Environment database wajib diisi: ${missingEnvironment.join(", ")}.`,
    );
  }
};

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "moto_dealer",
  ...(process.env.DB_SSL?.toLowerCase() === "true" ? { ssl: {} } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
  charset: "utf8mb4",
});
