const express = require('express');
const router = express.Router();
const MarcaController = require('../controllers/marcaController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

// Todas las rutas requieren autenticación y rol de administrador
router.use(verifyToken);
router.use(isAdmin);

// CRUD de marcas (solo administrador)
router.post('/', MarcaController.create);
router.get('/', MarcaController.getAll);
router.get('/:id', MarcaController.getById);
router.put('/:id', MarcaController.update);
router.delete('/:id', MarcaController.delete);

module.exports = router;
