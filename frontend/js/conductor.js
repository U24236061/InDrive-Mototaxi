// frontend/js/conductor.js
const socket = io('http://localhost:3000');
const usuario = JSON.parse(localStorage.getItem('usuario'));
if (!usuario || usuario.rol !== 'conductor') window.location.href = 'index.html';

document.getElementById('infoConductor').innerText = `${usuario.nombre} (${usuario.placa_moto})`;
socket.emit('registrar_usuario', usuario.id);

const map = L.map('map').setView([-4.9039, -80.6853], 15);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

let marcadorMoto, marcadorCliente, marcadorDestino;
let viajeActivo = null;

// Transmitir GPS del conductor en tiempo real
navigator.geolocation.watchPosition((pos) => {
    const { latitude: lat, longitude: lng } = pos.coords;
    if (!marcadorMoto) {
        marcadorMoto = L.marker([lat, lng]).addTo(map).bindPopup('🛵 Mi Mototaxi').openPopup();
        map.setView([lat, lng], 16);
    } else {
        marcadorMoto.setLatLng([lat, lng]);
    }
    if (viajeActivo) {
        socket.emit('actualizar_ubicacion', { destinoUserId: viajeActivo.clienteId, lat, lng });
    }
});

// Escuchar solicitudes de clientes
socket.on('solicitud_disponible', (sol) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.id = `sol_${sol.viajeId}`;
    card.innerHTML = `
        <strong>👤 ${sol.clienteNombre}</strong><br>
        <small>Destino: ${sol.destino_texto}</small><br>
        <p style="margin:5px 0;">Propone: <b>S/ ${sol.precio_propuesto}</b></p>
        <input type="number" id="oferta_${sol.viajeId}" value="${sol.precio_propuesto}" step="0.50">
        <button class="btn-amarillo" style="width:100%" onclick="ofertar(${sol.viajeId}, ${sol.cliente_id}, ${sol.origen_lat}, ${sol.origen_lng}, ${sol.destino_lat}, ${sol.destino_lng})">Enviar Oferta</button>
    `;
    document.getElementById('listaSolicitudes').appendChild(card);
});

function ofertar(viajeId, clienteId, oLat, oLng, dLat, dLng) {
    const precioOfertado = document.getElementById(`oferta_${viajeId}`).value;
    viajeActivo = { viajeId, clienteId, oLat, oLng, dLat, dLng };
    socket.emit('enviar_oferta_conductor', {
        viajeId,
        clienteId,
        conductorId: usuario.id,
        conductorNombre: usuario.nombre,
        placa: usuario.placa_moto,
        calificacion: usuario.calificacion,
        precioOfertado
    });
    alert('Oferta enviada al pasajero, esperando respuesta...');
}

socket.on('cerrar_solicitud', (viajeId) => {
    const el = document.getElementById(`sol_${viajeId}`);
    if (el) el.remove();
});

socket.on('oferta_aceptada', (datos) => {
    document.getElementById('listaSolicitudes').style.display = 'none';
    document.getElementById('panelViajeConductor').style.display = 'block';
    document.getElementById('detallePasajero').innerText = `Tarifa acordada: S/ ${datos.precioFinal}`;

    // Dibujar origen y destino del viaje en el mapa
    marcadorCliente = L.marker([viajeActivo.oLat, viajeActivo.oLng]).addTo(map).bindPopup('👤 Punto de recojo').openPopup();
    marcadorDestino = L.marker([viajeActivo.dLat, viajeActivo.dLng]).addTo(map).bindPopup('🏁 Destino');
});

function cambiarEstado(estado) {
    socket.emit('cambiar_estado_viaje', {
        viajeId: viajeActivo.viajeId,
        estado,
        clienteId: viajeActivo.clienteId,
        conductorId: usuario.id
    });
    if (estado === 'finalizado') {
        document.getElementById('panelViajeConductor').style.display = 'none';
        document.getElementById('panelCalificarPasajero').style.display = 'block';
    }
}

async function calificarPasajero() {
    await fetch('http://localhost:3000/api/viajes/calificar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            viaje_id: viajeActivo.viajeId,
            evaluador_id: usuario.id,
            evaluado_id: viajeActivo.clienteId,
            puntuacion: document.getElementById('puntuacionPasajero').value,
            comentario: document.getElementById('comentarioPasajero').value
        })
    });
    alert('Pasajero calificado');
    location.reload();
}

function cerrarSesion() { localStorage.clear(); window.location.href = 'index.html'; }
