import { pool } from "../config/database.js";

const columns = "id, name, brand, year, price, description, image";

export const motorModel = {
  async findAll() {
    const [rows] = await pool.execute(
      `SELECT ${columns} FROM motors ORDER BY id ASC`,
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT ${columns} FROM motors WHERE id = ? LIMIT 1`,
      [id],
    );
    return rows[0] || null;
  },

  async create(motor) {
    const [result] = await pool.execute(
      `INSERT INTO motors (name, brand, year, price, description, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        motor.name,
        motor.brand,
        motor.year,
        motor.price,
        motor.description,
        motor.image,
      ],
    );
    return this.findById(result.insertId);
  },

  async update(id, motor) {
    const [result] = await pool.execute(
      `UPDATE motors
       SET name = ?, brand = ?, year = ?, price = ?, description = ?, image = ?
       WHERE id = ?`,
      [
        motor.name,
        motor.brand,
        motor.year,
        motor.price,
        motor.description,
        motor.image,
        id,
      ],
    );

    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.execute("DELETE FROM motors WHERE id = ?", [
      id,
    ]);
    return result.affectedRows > 0;
  },
};
