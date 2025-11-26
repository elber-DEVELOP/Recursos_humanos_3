const pool = require('../../config/database');

const createUsersTable = async () => {
  const query = `
    -- Agregar columnas de password y rol a la tabla funcionarios si no existen
    DO $$ 
    BEGIN
      -- Agregar columna password
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'funcionarios' AND column_name = 'password'
      ) THEN
        ALTER TABLE funcionarios ADD COLUMN password VARCHAR(255);
      END IF;

      -- Agregar columna rol
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'funcionarios' AND column_name = 'rol'
      ) THEN
        ALTER TABLE funcionarios ADD COLUMN rol VARCHAR(50) DEFAULT 'docente';
      END IF;
    END $$;

    -- Crear índice en email para búsquedas rápidas (email ya existe en la tabla)
    CREATE INDEX IF NOT EXISTS idx_funcionarios_email ON funcionarios(email);
    
    -- Agregar constraint para validar roles
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_funcionarios_rol'
      ) THEN
        ALTER TABLE funcionarios 
        ADD CONSTRAINT chk_funcionarios_rol 
        CHECK (rol IN ('administrador', 'docente'));
      END IF;
    END $$;
  `;

  try {
    await pool.query(query);
    console.log('✅ Migración de usuarios completada');
  } catch (error) {
    console.error('❌ Error en migración de usuarios:', error);
    throw error;
  }
};

module.exports = { createUsersTable };
