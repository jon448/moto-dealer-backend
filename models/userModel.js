import { pool } from "../config/database.js";

export const userModel = {
  async create({ name, email, passwordHash }) {
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash],
    );
    const [rows] = await pool.execute(
      "SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1",
      [result.insertId],
    );
    return rows[0];
  },
};
