const ViajeModel = require('../models/viajeModel');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('🔌 Cliente conectado:', socket.id);

        // Unirse a una sala personal por ID de usuario
        socket.on('registrar_usuario', (userId) => {
            socket.join(`user_${userId}`);
        });

        // 1. Cliente solicita mototaxi con su tarifa propuesta
        socket.on('nueva_solicitud_viaje', async (datos) => {
            try {
                const viajeId = await ViajeModel.crearViaje(datos);
                const solicitud = { ...datos, viajeId };
                // Emitir a todos los conductores conectados
                io.emit('solicitud_disponible', solicitud);
                socket.emit('viaje_creado', solicitud);
            } catch (err) {
                console.error(err);
            }
        });

        // 2. Conductor envía contraoferta o acepta tarifa
        socket.on('enviar_oferta_conductor', (oferta) => {
            // oferta: { viajeId, clienteId, conductorId, conductorNombre, placa, calificacion, precioOfertado }
            io.to(`user_${oferta.clienteId}`).emit('nueva_oferta_recibida', oferta);
        });

        // 3. Cliente acepta la oferta de un conductor
        socket.on('aceptar_oferta', async (datos) => {
            // datos: { viajeId, clienteId, conductorId, precioFinal }
            await ViajeModel.asignarConductor(datos.viajeId, datos.conductorId, datos.precioFinal);
            // Avisar al conductor elegido y cerrar solicitud para los demás
            io.to(`user_${datos.conductorId}`).emit('oferta_aceptada', datos);
            io.emit('cerrar_solicitud', datos.viajeId);
        });

        // 4. Ubicación GPS en tiempo real (Conductor <-> Cliente)
        socket.on('actualizar_ubicacion', (data) => {
            // data: { destinoUserId, lat, lng, rol }
            io.to(`user_${data.destinoUserId}`).emit('ubicacion_remota', data);
        });

        // 5. Cambio de estado del viaje (en_curso / finalizado)
        socket.on('cambiar_estado_viaje', async ({ viajeId, estado, clienteId, conductorId }) => {
            await ViajeModel.actualizarEstado(viajeId, estado);
            io.to(`user_${clienteId}`).emit('estado_viaje_actualizado', { viajeId, estado });
            io.to(`user_${conductorId}`).emit('estado_viaje_actualizado', { viajeId, estado });
        });
    });
};