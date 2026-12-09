const db = require('../config/db');

class ViajeModel {
    static async crearViaje(datos) {
        const { cliente_id, origen_texto, destino_texto, origen_lat, origen_lng, destino_lat, destino_lng, precio_propuesto } = datos;
        const [result] = await db.query(
            `INSERT INTO viajes (cliente_id, origen_texto, destino_texto, origen_lat, origen_lng, destino_lat, destino_lng, precio_propuesto)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [cliente_id, origen_texto, destino_texto, origen_lat, origen_lng, destino_lat, destino_lng, precio_propuesto]
        );
        return result.insertId;
    }

    static async asignarConductor(viaje_id, conductor_id, precio_final) {
        await db.query(
            `UPDATE viajes SET conductor_id = ?, precio_final = ?, estado = 'aceptado' WHERE id = ?`,
            [conductor_id, precio_final, viaje_id]
        );
    }

    static async actualizarEstado(viaje_id, estado) {
        await db.query('UPDATE viajes SET estado = ? WHERE id = ?', [estado, viaje_id]);
    }

    static async guardarCalificacion({ viaje_id, evaluador_id, evaluado_id, puntuacion, comentario }) {
        await db.query(
            'INSERT INTO calificaciones (viaje_id, evaluador_id, evaluado_id, puntuacion, comentario) VALUES (?, ?, ?, ?, ?)',
            [viaje_id, evaluador_id, evaluado_id, puntuacion, comentario]
        );
        // Recalcular promedio
        await db.query(
            `UPDATE usuarios SET calificacion_promedio = (
                SELECT AVG(puntuacion) FROM calificaciones WHERE evaluado_id = ?
            ) WHERE id = ?`,
            [evaluado_id, evaluado_id]
        );
    }
}

module.exports = ViajeModel;