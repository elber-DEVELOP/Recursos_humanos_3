const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

// Middleware para verificar el token JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({
      success: false,
      message: 'Token no proporcionado. Acceso denegado.'
    });
  }

  // El token viene como "Bearer TOKEN", extraemos solo el token
  const bearerToken = token.startsWith('Bearer ') ? token.slice(7) : token;

  try {
    const decoded = jwt.verify(bearerToken, jwtConfig.secret);
    req.user = decoded; // Guardamos la información del usuario en la request
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};

// Middleware para verificar si el usuario es administrador
const isAdmin = (req, res, next) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere rol de administrador.'
    });
  }
  next();
};

// Middleware para verificar si el usuario es docente
const isDocente = (req, res, next) => {
  if (req.user.rol !== 'docente') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere rol de docente.'
    });
  }
  next();
};

// Middleware para verificar si el usuario es administrador o docente
const isAdminOrDocente = (req, res, next) => {
  if (req.user.rol !== 'administrador' && req.user.rol !== 'docente') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado.'
    });
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin,
  isDocente,
  isAdminOrDocente
};
