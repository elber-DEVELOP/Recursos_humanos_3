const MarcaModel = require('../models/marcaModel');

class MarcaController {
  // Crear nueva marca (solo administrador)
  static async create(req, res, next) {
    try {
      const { nombre } = req.body;

      if (!nombre) {
        return res.status(400).json({
          success: false,
          message: 'El nombre es requerido'
        });
      }

      const marca = await MarcaModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Marca creada exitosamente',
        data: marca
      });
    } catch (error) {
      next(error);
    }
  }

  // Listar todas las marcas (solo administrador)
  static async getAll(req, res, next) {
    try {
      const marcas = await MarcaModel.findAll();

      res.json({
        success: true,
        data: marcas
      });
    } catch (error) {
      next(error);
    }
  }

  // Obtener marca por ID (solo administrador)
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const marca = await MarcaModel.findById(id);

      if (!marca) {
        return res.status(404).json({
          success: false,
          message: 'Marca no encontrada'
        });
      }

      res.json({
        success: true,
        data: marca
      });
    } catch (error) {
      next(error);
    }
  }

  // Actualizar marca (solo administrador)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const marca = await MarcaModel.update(id, req.body);

      if (!marca) {
        return res.status(404).json({
          success: false,
          message: 'Marca no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Marca actualizada exitosamente',
        data: marca
      });
    } catch (error) {
      next(error);
    }
  }

  // Eliminar marca (solo administrador)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const marca = await MarcaModel.delete(id);

      if (!marca) {
        return res.status(404).json({
          success: false,
          message: 'Marca no encontrada'
        });
      }

      res.json({
        success: true,
        message: 'Marca eliminada exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = MarcaController;
