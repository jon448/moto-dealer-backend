import assert from "node:assert/strict";
import { test } from "node:test";

test("enables verified TLS when DB_SSL is true", async () => {
  const originalDbSsl = process.env.DB_SSL;
  process.env.DB_SSL = "true";

  const { pool } = await import("../config/database.js?tls-test");
  try {
    assert.equal(
      pool.pool.config.connectionConfig.ssl.rejectUnauthorized,
      true,
    );
  } finally {
    await pool.end();
    if (originalDbSsl === undefined) {
      delete process.env.DB_SSL;
    } else {
      process.env.DB_SSL = originalDbSsl;
    }
  }
});
