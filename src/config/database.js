const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = {
  max: Number(process.env.DB_POOL_MAX || 1),
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
};

const connectionString = process.env.DATABASE_URL
  || process.env.POSTGRES_URL
  || process.env.DATABASE_URL_POOLED
  || process.env.PRISMA_DATABASE_URL;

if (connectionString) {
  poolConfig.connectionString = connectionString;
} else {
  poolConfig.host = process.env.DB_HOST;
  poolConfig.port = Number(process.env.DB_PORT || 5432);
  poolConfig.database = process.env.DB_NAME;
  poolConfig.user = process.env.DB_USER;
  poolConfig.password = process.env.DB_PASSWORD;
}

if (process.env.DB_SSL === 'true') {
  poolConfig.ssl = { rejectUnauthorized: true };
}

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  console.log('✅ Conectado a la base de datos PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Error inesperado en la conexión de base de datos', err);
});

module.exports = pool;
