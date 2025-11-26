const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Ruta pública - Login
router.post('/login', AuthController.login);

// Ruta protegida - Obtener perfil del usuario autenticado
router.get('/profile', verifyToken, AuthController.getProfile);

module.exports = router;
//--- IGNORE ---77