const pool = require('../../config/database');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  console.log('🌱 Iniciando población de datos...');

  try {
    const adminPasswordInput = process.env.SEED_ADMIN_PASSWORD;
    const docentePasswordInput = process.env.SEED_DOCENTE_PASSWORD;

    if (!adminPasswordInput || !docentePasswordInput) {
      throw new Error('Define SEED_ADMIN_PASSWORD y SEED_DOCENTE_PASSWORD antes de ejecutar el seed');
    }

    const adminPassword = await bcrypt.hash(adminPasswordInput, 10);
    await pool.query(`
      INSERT INTO funcionarios 
      (tipo_documento_id, numero_documento, nombres, apellidos, estado_civil_id, 
       sexo, direccion, telefono, email, fecha_nacimiento, password, rol)
      VALUES 
      (1, '1000000001', 'Admin', 'Sistema', 1, 'M', 'Calle Principal 123', '3000000001', 
       'admin@recursoshumanos.com', '1990-01-01', $1, 'administrador')
      ON CONFLICT (tipo_documento_id, numero_documento)
       DO UPDATE SET email = EXCLUDED.email, password = EXCLUDED.password, rol = EXCLUDED.rol
    `, [adminPassword]);
    console.log('✅ Usuario administrador creado');

    const docentePassword = await bcrypt.hash(docentePasswordInput, 10);
    await pool.query(`
      INSERT INTO funcionarios 
      (tipo_documento_id, numero_documento, nombres, apellidos, estado_civil_id, 
       sexo, direccion, telefono, email, fecha_nacimiento, password, rol)
      VALUES 
      (1, '1000000002', 'Juan', 'Pérez Docente', 1, 'M', 'Carrera 45 #67-89', '3000000002', 
       'docente@recursoshumanos.com', '1985-06-15', $1, 'docente')
      ON CONFLICT (tipo_documento_id, numero_documento)
       DO UPDATE SET email = EXCLUDED.email, password = EXCLUDED.password, rol = EXCLUDED.rol
    `, [docentePassword]);
    console.log('✅ Usuario docente creado');

    // Crear estados de equipos
    await pool.query(`
      INSERT INTO estados_equipos (nombre, descripcion) VALUES
      ('Disponible', 'Equipo disponible para asignación'),
      ('En uso', 'Equipo actualmente en uso'),
      ('En mantenimiento', 'Equipo en proceso de mantenimiento'),
      ('Dañado', 'Equipo con fallas o dañado'),
      ('De baja', 'Equipo dado de baja')
      ON CONFLICT (nombre) DO NOTHING
    `);
    console.log('✅ Estados de equipos creados');

    // Crear marcas
    await pool.query(`
      INSERT INTO marcas (nombre, descripcion) VALUES
      ('HP', 'Hewlett-Packard'),
      ('Dell', 'Dell Technologies'),
      ('Lenovo', 'Lenovo Group Limited'),
      ('Apple', 'Apple Inc.'),
      ('Asus', 'ASUSTeK Computer Inc.')
      ON CONFLICT (nombre) DO NOTHING
    `);
    console.log('✅ Marcas creadas');

    // Crear tipos de equipos
    await pool.query(`
      INSERT INTO tipos_equipos (nombre, descripcion) VALUES
      ('Laptop', 'Computadora portátil'),
      ('Desktop', 'Computadora de escritorio'),
      ('Monitor', 'Pantalla de visualización'),
      ('Teclado', 'Dispositivo de entrada'),
      ('Mouse', 'Dispositivo de entrada'),
      ('Impresora', 'Dispositivo de impresión'),
      ('Tablet', 'Dispositivo tablet')
      ON CONFLICT (nombre) DO NOTHING
    `);
    console.log('✅ Tipos de equipos creados');

    // Crear algunos inventarios de ejemplo
    const estados = await pool.query('SELECT id FROM estados_equipos LIMIT 3');
    const marcas = await pool.query('SELECT id FROM marcas LIMIT 3');
    const tipos = await pool.query('SELECT id FROM tipos_equipos LIMIT 3');

    if (estados.rows.length > 0 && marcas.rows.length > 0 && tipos.rows.length > 0) {
      await pool.query(`
        INSERT INTO inventarios 
        (codigo, nombre, descripcion, estado_id, marca_id, tipo_equipo_id, fecha_adquisicion)
        VALUES
        ('EQ-001', 'Laptop HP Pavilion', 'Laptop para desarrollo', $1, $2, $3, '2024-01-15'),
        ('EQ-002', 'Desktop Dell Optiplex', 'Computadora de escritorio oficina', $4, $5, $6, '2024-02-20'),
        ('EQ-003', 'Laptop Lenovo ThinkPad', 'Laptop para administración', $7, $8, $9, '2024-03-10')
        ON CONFLICT (codigo) DO NOTHING
      `, [
        estados.rows[0].id, marcas.rows[0].id, tipos.rows[0].id,
        estados.rows[1].id, marcas.rows[1].id, tipos.rows[1].id,
        estados.rows[2].id, marcas.rows[2].id, tipos.rows[2].id
      ]);
      console.log('✅ Inventarios de ejemplo creados');
    }

    console.log('\n🎉 Población de datos completada exitosamente');
    console.log('\n📝 Credenciales de acceso:');
    console.log('   Administrador:');
    console.log('     Email: admin@recursoshumanos.com');
    console.log('   Docente:');
    console.log('     Email: docente@recursoshumanos.com');
    console.log('     Passwords: las definidas en SEED_ADMIN_PASSWORD y SEED_DOCENTE_PASSWORD\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error poblando la base de datos:', error);
    process.exit(1);
  }
};

seedDatabase();
