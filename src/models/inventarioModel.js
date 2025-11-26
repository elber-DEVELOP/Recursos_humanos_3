const pool = require('../config/database');

class InventarioModel {
  // Crear nuevo inventario
  static async create(data) {
    const { codigo, nombre, descripcion, estado_id, marca_id, tipo_equipo_id, fecha_adquisicion } = data;
    
    const query = `
      INSERT INTO inventarios 
      (codigo, nombre, descripcion, estado_id, marca_id, tipo_equipo_id, fecha_adquisicion)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [codigo, nombre, descripcion, estado_id, marca_id, tipo_equipo_id, fecha_adquisicion];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Listar todos los inventarios con información relacionada
  static async findAll() {
    const query = `
      SELECT i.*, 
             e.nombre as estado_nombre,
             m.nombre as marca_nombre,
             t.nombre as tipo_equipo_nombre
      FROM inventarios i
      LEFT JOIN estados_equipos e ON i.estado_id = e.id
      LEFT JOIN marcas m ON i.marca_id = m.id
      LEFT JOIN tipos_equipos t ON i.tipo_equipo_id = t.id
      ORDER BY i.id
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  // Buscar por ID
  static async findById(id) {
    const query = `
      SELECT i.*, 
             e.nombre as estado_nombre,
             m.nombre as marca_nombre,
             t.nombre as tipo_equipo_nombre
      FROM inventarios i
      LEFT JOIN estados_equipos e ON i.estado_id = e.id
      LEFT JOIN marcas m ON i.marca_id = m.id
      LEFT JOIN tipos_equipos t ON i.tipo_equipo_id = t.id
      WHERE i.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Actualizar inventario
  static async update(id, data) {
    const { codigo, nombre, descripcion, estado_id, marca_id, tipo_equipo_id, fecha_adquisicion } = data;
    
    const query = `
      UPDATE inventarios
      SET codigo = $1, nombre = $2, descripcion = $3, estado_id = $4, 
          marca_id = $5, tipo_equipo_id = $6, fecha_adquisicion = $7,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
    `;
    
    const values = [codigo, nombre, descripcion, estado_id, marca_id, tipo_equipo_id, fecha_adquisicion, id];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Eliminar inventario
  static async delete(id) {
    const query = 'DELETE FROM inventarios WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = InventarioModel;
