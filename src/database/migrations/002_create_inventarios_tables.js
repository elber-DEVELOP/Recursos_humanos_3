const pool = require('../../config/database');

const createInventariosTable = async () => {
  const query = `
    -- Crear tabla de inventarios si no existe
    CREATE TABLE IF NOT EXISTS inventarios (
      id SERIAL PRIMARY KEY,
      codigo VARCHAR(50) UNIQUE NOT NULL,
      nombre VARCHAR(255) NOT NULL,
      descripcion TEXT,
      estado_id INTEGER,
      marca_id INTEGER,
      tipo_equipo_id INTEGER,
      fecha_adquisicion DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Crear tabla de estados de equipos si no existe
    CREATE TABLE IF NOT EXISTS estados_equipos (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) UNIQUE NOT NULL,
      descripcion TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Crear tabla de marcas si no existe
    CREATE TABLE IF NOT EXISTS marcas (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) UNIQUE NOT NULL,
      descripcion TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Crear tabla de tipos de equipos si no existe
    CREATE TABLE IF NOT EXISTS tipos_equipos (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(100) UNIQUE NOT NULL,
      descripcion TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Agregar foreign keys si no existen
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_inventarios_estado'
      ) THEN
        ALTER TABLE inventarios 
        ADD CONSTRAINT fk_inventarios_estado 
        FOREIGN KEY (estado_id) REFERENCES estados_equipos(id);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_inventarios_marca'
      ) THEN
        ALTER TABLE inventarios 
        ADD CONSTRAINT fk_inventarios_marca 
        FOREIGN KEY (marca_id) REFERENCES marcas(id);
      END IF;

      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_inventarios_tipo'
      ) THEN
        ALTER TABLE inventarios 
        ADD CONSTRAINT fk_inventarios_tipo 
        FOREIGN KEY (tipo_equipo_id) REFERENCES tipos_equipos(id);
      END IF;
    END $$;
  `;

  try {
    await pool.query(query);
    console.log('✅ Migración de inventarios completada');
  } catch (error) {
    console.error('❌ Error en migración de inventarios:', error);
    throw error;
  }
};

module.exports = { createInventariosTable };
