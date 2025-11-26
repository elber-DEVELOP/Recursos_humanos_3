const pool = require('../config/database');

class EstadoEquipoModel {
  // Crear nuevo estado
  static async create(data) {
    const { nombre, descripcion } = data;
    const query = `
      INSERT INTO estados_equipos (nombre, descripcion)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion]);
    return result.rows[0];
  }

  // Listar todos los estados
  static async findAll() {
    const query = 'SELECT * FROM estados_equipos ORDER BY id';
    const result = await pool.query(query);
    return result.rows;
  }

  // Buscar por ID
  static async findById(id) {
    const query = 'SELECT * FROM estados_equipos WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Actualizar estado
  static async update(id, data) {
    const { nombre, descripcion } = data;
    const query = `
      UPDATE estados_equipos
      SET nombre = $1, descripcion = $2
      WHERE id = $3
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion, id]);
    return result.rows[0];
  }

  // Eliminar estado
  static async delete(id) {
    const query = 'DELETE FROM estados_equipos WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = EstadoEquipoModel;
