const UserModel = require('../models/userModel');

class UserController {
  // Crear nuevo usuario (solo administrador)
  static async create(req, res, next) {
    try {
      const { tipo_documento_id, numero_documento, nombres, apellidos, 
              estado_civil_id, sexo, email, password, rol } = req.body;

      // Validaciones
      if (!tipo_documento_id || !numero_documento || !nombres || !apellidos || 
          !estado_civil_id || !sexo || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Los campos tipo_documento_id, numero_documento, nombres, apellidos, estado_civil_id, sexo, email y password son requeridos'
        });
      }

      // Validar rol
      if (rol && rol !== 'administrador' && rol !== 'docente') {
        return res.status(400).json({
          success: false,
          message: 'El rol debe ser "administrador" o "docente"'
        });
      }

      const user = await UserModel.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Usuario creado exitosamente',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // Listar todos los usuarios (solo administrador)
  static async getAll(req, res, next) {
    try {
      const users = await UserModel.findAll();

      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  }

  // Obtener usuario por ID (solo administrador)
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await UserModel.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // Actualizar usuario (solo administrador)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { rol } = req.body;

      // Validar rol si se proporciona
      if (rol && rol !== 'administrador' && rol !== 'docente') {
        return res.status(400).json({
          success: false,
          message: 'El rol debe ser "administrador" o "docente"'
        });
      }

      const user = await UserModel.update(id, req.body);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Usuario actualizado exitosamente',
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // Eliminar usuario (solo administrador)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const user = await UserModel.delete(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }

      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
