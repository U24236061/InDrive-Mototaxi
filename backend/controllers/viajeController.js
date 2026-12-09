// backend/controllers/viajeController.js
const ViajeModel = require('../models/viajeModel');

exports.calificar = async (req, res) => {
    try {
        await ViajeModel.guardarCalificacion(req.body);
        res.json({ mensaje: 'Calificación guardada correctamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
