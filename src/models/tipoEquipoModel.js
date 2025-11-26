const pool = require('../config/database');

class TipoEquipoModel {
  // Crear nuevo tipo de equipo
  static async create(data) {
    const { nombre, descripcion } = data;
    const query = `
      INSERT INTO tipos_equipos (nombre, descripcion)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion]);
    return result.rows[0];
  }

  // Listar todos los tipos de equipos
  static async findAll() {
    const query = 'SELECT * FROM tipos_equipos ORDER BY id';
    const result = await pool.query(query);
    return result.rows;
  }

  // Buscar por ID
  static async findById(id) {
    const query = 'SELECT * FROM tipos_equipos WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Actualizar tipo de equipo
  static async update(id, data) {
    const { nombre, descripcion } = data;
    const query = `
      UPDATE tipos_equipos
      SET nombre = $1, descripcion = $2
      WHERE id = $3
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion, id]);
    return result.rows[0];
  }

  // Eliminar tipo de equipo
  static async delete(id) {
    const query = 'DELETE FROM tipos_equipos WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = TipoEquipoModel;
