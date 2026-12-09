const db = require('../config/db');

class UsuarioModel {
    static async crear(datos) {
        const { nombre, email, password, telefono, rol, placa_moto, licencia, modelo_moto } = datos;
        // Si es conductor, entra en estado 'pendiente' hasta que el admin lo apruebe
        const estado = rol === 'conductor' ? 'pendiente' : 'activo';
        const [result] = await db.query(
            `INSERT INTO usuarios (nombre, email, password, telefono, rol, estado, placa_moto, licencia, modelo_moto) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [nombre, email, password, telefono, rol, estado, placa_moto || null, licencia || null, modelo_moto || null]
        );
        return result.insertId;
    }

    static async buscarPorEmail(email) {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        return rows[0];
    }

    static async listarTodos() {
        const [rows] = await db.query(
            'SELECT id, nombre, email, telefono, rol, estado, placa_moto, licencia, modelo_moto, calificacion_promedio FROM usuarios ORDER BY creado_en DESC'
        );
        return rows;
    }

    static async cambiarEstado(id, estado) {
        await db.query('UPDATE usuarios SET estado = ? WHERE id = ?', [estado, id]);
    }
}

module.exports = UsuarioModel;