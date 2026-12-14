import "dotenv/config";
import { pool, validateDatabaseEnvironment } from "../config/database.js";

try {
  validateDatabaseEnvironment();
  await pool.query("SELECT 1");
  console.log("Koneksi MySQL berhasil.");
} catch (error) {
  console.error(
    error.message.startsWith("Environment database wajib diisi:")
      ? error.message
      : "Koneksi MySQL gagal. Periksa konfigurasi DB_* dan pastikan database tersedia.",
  );
  process.exitCode = 1;
} finally {
  await pool.end();
}
