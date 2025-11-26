const { createUsersTable } = require('./001_create_users_table');
const { createInventariosTable } = require('./002_create_inventarios_tables');

const runMigrations = async () => {
  console.log('🚀 Iniciando migraciones...');
  
  try {
    await createUsersTable();
    await createInventariosTable();
    console.log('✅ Todas las migraciones completadas exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error ejecutando migraciones:', error);
    process.exit(1);
  }
};

runMigrations();
