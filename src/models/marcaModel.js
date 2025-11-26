const pool = require('../config/database');

class MarcaModel {
  // Crear nueva marca
  static async create(data) {
    const { nombre, descripcion } = data;
    const query = `
      INSERT INTO marcas (nombre, descripcion)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion]);
    return result.rows[0];
  }

  // Listar todas las marcas
  static async findAll() {
    const query = 'SELECT * FROM marcas ORDER BY id';
    const result = await pool.query(query);
    return result.rows;
  }

  // Buscar por ID
  static async findById(id) {
    const query = 'SELECT * FROM marcas WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Actualizar marca
  static async update(id, data) {
    const { nombre, descripcion } = data;
    const query = `
      UPDATE marcas
      SET nombre = $1, descripcion = $2
      WHERE id = $3
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion, id]);
    return result.rows[0];
  }

  // Eliminar marca
  static async delete(id) {
    const query = 'DELETE FROM marcas WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = MarcaModel;
