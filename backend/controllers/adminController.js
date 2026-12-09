// backend/controllers/adminController.js
const UsuarioModel = require('../models/usuarioModel');

exports.obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await UsuarioModel.listarTodos();
        res.json(usuarios);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.actualizarEstadoUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body; // 'activo' o 'suspendido'
        await UsuarioModel.cambiarEstado(id, estado);
        res.json({ mensaje: `Estado actualizado a ${estado}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};