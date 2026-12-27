const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class UserModel {
  // Crear nuevo usuario
  static async create(userData) {
    const { tipo_documento_id, numero_documento, nombres, apellidos, 
            estado_civil_id, sexo, direccion, telefono, email, 
            fecha_nacimiento, password, rol = 'docente' } = userData;
    
    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const query = `
      INSERT INTO funcionarios 
      (tipo_documento_id, numero_documento, nombres, apellidos, estado_civil_id, 
       sexo, direccion, telefono, email, fecha_nacimiento, password, rol)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id, tipo_documento_id, numero_documento, nombres, apellidos, 
                estado_civil_id, sexo, direccion, telefono, email, 
                fecha_nacimiento, rol
    `;
    
    const values = [tipo_documento_id, numero_documento, nombres, apellidos, 
                    estado_civil_id, sexo, direccion, telefono, email, 
                    fecha_nacimiento, hashedPassword, rol];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Buscar usuario por email
  static async findByEmail(email) {
    const query = `
      SELECT f.id, f.tipo_documento_id, f.numero_documento, f.nombres, f.apellidos, 
             f.estado_civil_id, f.sexo, f.direccion, f.telefono, f.email, 
             f.fecha_nacimiento, f.password, f.rol,
             td.nombre as tipo_documento_nombre,
             ec.nombre as estado_civil_nombre
      FROM funcionarios f
      LEFT JOIN tipo_documento td ON f.tipo_documento_id = td.id
      LEFT JOIN estado_civil ec ON f.estado_civil_id = ec.id
      WHERE f.email = $1
    `;
    
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }

  // Buscar usuario por ID
  static async findById(id) {
    const query = `
      SELECT f.id, f.tipo_documento_id, f.numero_documento, f.nombres, f.apellidos, 
             f.estado_civil_id, f.sexo, f.direccion, f.telefono, f.email, 
             f.fecha_nacimiento, f.rol,
             td.nombre as tipo_documento_nombre,
             ec.nombre as estado_civil_nombre
      FROM funcionarios f
      LEFT JOIN tipo_documento td ON f.tipo_documento_id = td.id
      LEFT JOIN estado_civil ec ON f.estado_civil_id = ec.id
      WHERE f.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findPasswordById(id) {
    const result = await pool.query(
      'SELECT password FROM funcionarios WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  // Listar todos los usuarios
  static async findAll() {
    const query = `
      SELECT f.id, f.tipo_documento_id, f.numero_documento, f.nombres, f.apellidos, 
             f.estado_civil_id, f.sexo, f.direccion, f.telefono, f.email, 
             f.fecha_nacimiento, f.rol,
             td.nombre as tipo_documento_nombre,
             ec.nombre as estado_civil_nombre
      FROM funcionarios f
      LEFT JOIN tipo_documento td ON f.tipo_documento_id = td.id
      LEFT JOIN estado_civil ec ON f.estado_civil_id = ec.id
      ORDER BY f.id
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  // Actualizar usuario
  static async update(id, userData) {
    const { tipo_documento_id, numero_documento, nombres, apellidos, 
            estado_civil_id, sexo, direccion, telefono, email, 
            fecha_nacimiento, password, rol } = userData;
    
    let query, values;
    
    if (password) {
      // Si se proporciona password, encriptarlo
      const hashedPassword = await bcrypt.hash(password, 10);
      query = `
        UPDATE funcionarios
        SET tipo_documento_id = $1, numero_documento = $2, nombres = $3, 
            apellidos = $4, estado_civil_id = $5, sexo = $6, direccion = $7, 
            telefono = $8, email = $9, fecha_nacimiento = $10, password = $11, rol = $12
        WHERE id = $13
        RETURNING id, tipo_documento_id, numero_documento, nombres, apellidos, 
                  estado_civil_id, sexo, direccion, telefono, email, 
                  fecha_nacimiento, rol
      `;
      values = [tipo_documento_id, numero_documento, nombres, apellidos, 
                estado_civil_id, sexo, direccion, telefono, email, 
                fecha_nacimiento, hashedPassword, rol, id];
    } else {
      // Si no se proporciona password, no actualizarlo
      query = `
        UPDATE funcionarios
        SET tipo_documento_id = $1, numero_documento = $2, nombres = $3, 
            apellidos = $4, estado_civil_id = $5, sexo = $6, direccion = $7, 
            telefono = $8, email = $9, fecha_nacimiento = $10, rol = $11
        WHERE id = $12
        RETURNING id, tipo_documento_id, numero_documento, nombres, apellidos, 
                  estado_civil_id, sexo, direccion, telefono, email, 
                  fecha_nacimiento, rol
      `;
      values = [tipo_documento_id, numero_documento, nombres, apellidos, 
                estado_civil_id, sexo, direccion, telefono, email, 
                fecha_nacimiento, rol, id];
    }
    
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Eliminar usuario
  static async delete(id) {
    const query = 'DELETE FROM funcionarios WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  // Verificar contraseña
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updatePassword(id, password) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'UPDATE funcionarios SET password = $1 WHERE id = $2 RETURNING id',
      [hashedPassword, id]
    );
    return result.rows[0];
  }
}

module.exports = UserModel;
