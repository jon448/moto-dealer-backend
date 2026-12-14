import "dotenv/config";
import app from "./app.js";
import { pool, validateDatabaseEnvironment } from "./config/database.js";

const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT harus berupa angka antara 1 dan 65535.");
}

const startServer = async () => {
  try {
    validateDatabaseEnvironment();
    await pool.query("SELECT 1");
  } catch (error) {
    console.error(
      error.message.startsWith("Environment database wajib diisi:")
        ? error.message
        : "Tidak dapat terhubung ke MySQL. Periksa konfigurasi DB_* dan pastikan database tersedia.",
    );
    await pool.end();
    process.exitCode = 1;
    return;
  }

  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`Moto Dealer API berjalan pada port ${port}.`);
  });

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    server.close(async (error) => {
      if (error) {
        console.error("Gagal menghentikan HTTP server dengan baik.");
        process.exitCode = 1;
      }
      await pool.end();
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer().catch(async (error) => {
  console.error("Server gagal dijalankan:", error.message);
  await pool.end();
  process.exitCode = 1;
});
