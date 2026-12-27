const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const inventarioRoutes = require('./routes/inventarioRoutes');
const estadoEquipoRoutes = require('./routes/estadoEquipoRoutes');
const marcaRoutes = require('./routes/marcaRoutes');
const tipoEquipoRoutes = require('./routes/tipoEquipoRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

///Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    message: 'API de Recursos Humanos - Autenticación y Autorización con JWT',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      inventarios: '/api/inventarios',
      estados: '/api/estados-equipos',
      marcas: '/api/marcas',
      tiposEquipos: '/api/tipos-equipos'
    }
  });
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/inventarios', inventarioRoutes);
app.use('/api/estados-equipos', estadoEquipoRoutes);
app.use('/api/marcas', marcaRoutes);
app.use('/api/tipos-equipos', tipoEquipoRoutes);

// Middleware de manejo de errores
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Servidor iniciado exitosamente                      ║
║                                                           ║
║   📍 URL: http://localhost:${PORT}                         ║
║   🔐 JWT Autenticación activada                          ║
║   📦 Base de datos: PostgreSQL                           ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);
  });
}

module.exports = app;
