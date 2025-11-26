const express = require('express');
const router = express.Router();
const TipoEquipoController = require('../controllers/tipoEquipoController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación y rol de administrador
router.use(verifyToken);
router.use(isAdmin);

// CRUD de tipos de equipos (solo administrador)
router.post('/', TipoEquipoController.create);
router.get('/', TipoEquipoController.getAll);
router.get('/:id', TipoEquipoController.getById);
router.put('/:id', TipoEquipoController.update);
router.delete('/:id', TipoEquipoController.delete);

module.exports = router;
