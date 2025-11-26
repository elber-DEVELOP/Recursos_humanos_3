const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

// Todas las rutas de usuarios requieren autenticación y rol de administrador
router.use(verifyToken);
router.use(isAdmin);

// CRUD de usuarios (solo administrador)
router.post('/', UserController.create);
router.get('/', UserController.getAll);
router.get('/:id', UserController.getById);
router.put('/:id', UserController.update);
router.delete('/:id', UserController.delete);

module.exports = router;
