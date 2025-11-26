const TipoEquipoModel = require('../models/tipoEquipoModel');

class TipoEquipoController {
  // Crear nuevo tipo de equipo (solo administrador)
  static async create(req, res, next) {
    try {
      const { nombre } = req.body;

      if (!nombre) {
        return res.status(400).json({
          success: false,
          message: 'El nombre es requerido'
        });
      }

      const tipoEquipo = await TipoEquipoModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Tipo de equipo creado exitosamente',
        data: tipoEquipo
      });
    } catch (error) {
      next(error);
    }
  }

  // Listar todos los tipos de equipos (solo administrador)
  static async getAll(req, res, next) {
    try {
      const tiposEquipos = await TipoEquipoModel.findAll();

      res.json({
        success: true,
        data: tiposEquipos
      });
    } catch (error) {
      next(error);
    }
  }

  // Obtener tipo de equipo por ID (solo administrador)
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const tipoEquipo = await TipoEquipoModel.findById(id);

      if (!tipoEquipo) {
        return res.status(404).json({
          success: false,
          message: 'Tipo de equipo no encontrado'
        });
      }

      res.json({
        success: true,
        data: tipoEquipo
      });
    } catch (error) {
      next(error);
    }
  }

  // Actualizar tipo de equipo (solo administrador)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const tipoEquipo = await TipoEquipoModel.update(id, req.body);

      if (!tipoEquipo) {
        return res.status(404).json({
          success: false,
          message: 'Tipo de equipo no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Tipo de equipo actualizado exitosamente',
        data: tipoEquipo
      });
    } catch (error) {
      next(error);
    }
  }

  // Eliminar tipo de equipo (solo administrador)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const tipoEquipo = await TipoEquipoModel.delete(id);

      if (!tipoEquipo) {
        return res.status(404).json({
          success: false,
          message: 'Tipo de equipo no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Tipo de equipo eliminado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TipoEquipoController;
