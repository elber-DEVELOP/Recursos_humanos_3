const pool = require('../../config/database');

const createBaseTables = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS tipo_documento (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS estado_civil (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS funcionarios (
      id SERIAL PRIMARY KEY,
      tipo_documento_id INTEGER NOT NULL REFERENCES tipo_documento(id),
      numero_documento VARCHAR(50) NOT NULL,
      nombres VARCHAR(100) NOT NULL,
      apellidos VARCHAR(100) NOT NULL,
      estado_civil_id INTEGER NOT NULL REFERENCES estado_civil(id),
      sexo VARCHAR(20) NOT NULL,
      direccion TEXT,
      telefono VARCHAR(30),
      email VARCHAR(255) NOT NULL UNIQUE,
      fecha_nacimiento DATE,
      password VARCHAR(255),
      rol VARCHAR(50) NOT NULL DEFAULT 'docente',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT uq_funcionarios_documento UNIQUE (tipo_documento_id, numero_documento)
    );

    INSERT INTO tipo_documento (id, nombre)
    VALUES (1, 'Cédula')
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO estado_civil (id, nombre)
    VALUES (1, 'No especificado')
    ON CONFLICT (id) DO NOTHING;

    SELECT setval(
      pg_get_serial_sequence('tipo_documento', 'id'),
      (SELECT MAX(id) FROM tipo_documento)
    );

    SELECT setval(
      pg_get_serial_sequence('estado_civil', 'id'),
      (SELECT MAX(id) FROM estado_civil)
    );
  `;

  try {
    await pool.query(query);
    console.log('✅ Esquema base de Recursos Humanos completado');
  } catch (error) {
    console.error('❌ Error creando el esquema base de Recursos Humanos:', error);
    throw error;
  }
};

module.exports = { createBaseTables };
