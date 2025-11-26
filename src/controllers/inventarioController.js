const InventarioModel = require('../models/inventarioModel');

class InventarioController {
  // Crear nuevo inventario (solo administrador)
  static async create(req, res, next) {
    try {
      const { codigo, nombre } = req.body;

      if (!codigo || !nombre) {
        return res.status(400).json({
          success: false,
          message: 'Código y nombre son requeridos'
        });
      }

      const inventario = await InventarioModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Inventario creado exitosamente',
        data: inventario
      });
    } catch (error) {
      next(error);
    }
  }

  // Listar todos los inventarios (administrador y docente)
  static async getAll(req, res, next) {
    try {
      const inventarios = await InventarioModel.findAll();

      res.json({
        success: true,
        data: inventarios
      });
    } catch (error) {
      next(error);
    }
  }

  // Obtener inventario por ID (administrador y docente)
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const inventario = await InventarioModel.findById(id);

      if (!inventario) {
        return res.status(404).json({
          success: false,
          message: 'Inventario no encontrado'
        });
      }

      res.json({
        success: true,
        data: inventario
      });
    } catch (error) {
      next(error);
    }
  }

  // Actualizar inventario (solo administrador)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const inventario = await InventarioModel.update(id, req.body);

      if (!inventario) {
        return res.status(404).json({
          success: false,
          message: 'Inventario no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Inventario actualizado exitosamente',
        data: inventario
      });
    } catch (error) {
      next(error);
    }
  }

  // Eliminar inventario (solo administrador)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const inventario = await InventarioModel.delete(id);

      if (!inventario) {
        return res.status(404).json({
          success: false,
          message: 'Inventario no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Inventario eliminado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = InventarioController;
