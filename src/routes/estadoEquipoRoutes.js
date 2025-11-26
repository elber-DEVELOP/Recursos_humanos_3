const express = require('express');
const router = express.Router();
const EstadoEquipoController = require('../controllers/estadoEquipoController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación y rol de administrador
router.use(verifyToken);
router.use(isAdmin);

// CRUD de estados de equipos (solo administrador)
router.post('/', EstadoEquipoController.create);
router.get('/', EstadoEquipoController.getAll);
router.get('/:id', EstadoEquipoController.getById);
router.put('/:id', EstadoEquipoController.update);
router.delete('/:id', EstadoEquipoController.delete);

module.exports = router;
