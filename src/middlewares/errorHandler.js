// Middleware para manejo de errores
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Error de validación de PostgreSQL
  if (err.code === '23505') {
    return res.status(400).json({
      success: false,
      message: 'El registro ya existe (clave duplicada)',
      error: err.detail
    });
  }

  // Error de foreign key
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Error de integridad referencial',
      error: err.detail
    });
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expirado'
    });
  }

  // Error genérico
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
