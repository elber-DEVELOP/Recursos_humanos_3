const EstadoEquipoModel = require('../models/estadoEquipoModel');

class EstadoEquipoController {
  // Crear nuevo estado (solo administrador)
  static async create(req, res, next) {
    try {
      const { nombre } = req.body;

      if (!nombre) {
        return res.status(400).json({
          success: false,
          message: 'El nombre es requerido'
        });
      }

      const estado = await EstadoEquipoModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Estado de equipo creado exitosamente',
        data: estado
      });
    } catch (error) {
      next(error);
    }
  }

  // Listar todos los estados (solo administrador)
  static async getAll(req, res, next) {
    try {
      const estados = await EstadoEquipoModel.findAll();

      res.json({
        success: true,
        data: estados
      });
    } catch (error) {
      next(error);
    }
  }

  // Obtener estado por ID (solo administrador)
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const estado = await EstadoEquipoModel.findById(id);

      if (!estado) {
        return res.status(404).json({
          success: false,
          message: 'Estado de equipo no encontrado'
        });
      }

      res.json({
        success: true,
        data: estado
      });
    } catch (error) {
      next(error);
    }
  }

  // Actualizar estado (solo administrador)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const estado = await EstadoEquipoModel.update(id, req.body);

      if (!estado) {
        return res.status(404).json({
          success: false,
          message: 'Estado de equipo no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Estado de equipo actualizado exitosamente',
        data: estado
      });
    } catch (error) {
      next(error);
    }
  }

  // Eliminar estado (solo administrador)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const estado = await EstadoEquipoModel.delete(id);

      if (!estado) {
        return res.status(404).json({
          success: false,
          message: 'Estado de equipo no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Estado de equipo eliminado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = EstadoEquipoController;
