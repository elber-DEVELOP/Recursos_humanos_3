const express = require('express');
const router = express.Router();
const InventarioController = require('../controllers/inventarioController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Rutas de lectura (disponibles para administrador y docente)
router.get('/', InventarioController.getAll);
router.get('/:id', InventarioController.getById);

// Rutas de escritura (solo administrador)
router.post('/', isAdmin, InventarioController.create);
router.put('/:id', isAdmin, InventarioController.update);
router.delete('/:id', isAdmin, InventarioController.delete);

module.exports = router;
