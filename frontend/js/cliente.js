// frontend/js/cliente.js
const socket = io('http://localhost:3000');
const usuario = JSON.parse(localStorage.getItem('usuario'));
if (!usuario || usuario.rol !== 'cliente') window.location.href = 'index.html';

document.getElementById('nombreUsuario').innerText = `Hola, ${usuario.nombre}`;
socket.emit('registrar_usuario', usuario.id);

let miLat = -4.9039, miLng = -80.6853; // Coordenadas base
let destLat = null, destLng = null;
let viajeActualId = null, conductorActualId = null;
let marcadorCliente, marcadorDestino, marcadorMoto;

// Inicializar Mapa
const map = L.map('map').setView([miLat, miLng], 15);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

// Geolocalización en tiempo real del Pasajero
navigator.geolocation.watchPosition((pos) => {
    miLat = pos.coords.latitude;
    miLng = pos.coords.longitude;
    if (!marcadorCliente) {
        marcadorCliente = L.marker([miLat, miLng]).addTo(map).bindPopup('📍 Tu ubicación').openPopup();
        map.setView([miLat, miLng], 16);
    } else {
        marcadorCliente.setLatLng([miLat, miLng]);
    }
    if (conductorActualId) {
        socket.emit('actualizar_ubicacion', { destinoUserId: conductorActualId, lat: miLat, lng: miLng });
    }
});

// Seleccionar destino haciendo clic en el mapa
map.on('click', (e) => {
    destLat = e.latlng.lat;
    destLng = e.latlng.lng;
    if (marcadorDestino) map.removeLayer(marcadorDestino);
    marcadorDestino = L.marker([destLat, destLng]).addTo(map).bindPopup('🏁 Destino').openPopup();
});

function solicitarMototaxi() {
    if (!destLat) return alert('Por favor haz clic en el mapa para marcar tu destino.');
    socket.emit('nueva_solicitud_viaje', {
        cliente_id: usuario.id,
        clienteNombre: usuario.nombre,
        origen_texto: document.getElementById('origenTexto').value,
        destino_texto: document.getElementById('destinoTexto').value,
        origen_lat: miLat, origen_lng: miLng,
        destino_lat: destLat, destino_lng: destLng,
        precio_propuesto: document.getElementById('precioPropuesto').value
    });
    document.getElementById('panelOfertas').style.display = 'block';
}

socket.on('viaje_creado', (data) => { viajeActualId = data.viajeId; });

// Recibir propuestas de conductores en tiempo real
socket.on('nueva_oferta_recibida', (oferta) => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
        <strong>🛵 ${oferta.conductorNombre}</strong> (⭐ ${oferta.calificacion})<br>
        <span>Placa: <b>${oferta.placa}</b></span><br>
        <h4 style="color:#0D47A1; margin:5px 0;">Oferta: S/ ${oferta.precioOfertado}</h4>
        <button class="btn-amarillo" onclick="aceptarOferta(${oferta.conductorId}, '${oferta.conductorNombre}', '${oferta.placa}', ${oferta.precioOfertado})">Aceptar Mototaxi</button>
    `;
    document.getElementById('listaOfertas').appendChild(div);
});

function aceptarOferta(conductorId, nombre, placa, precio) {
    conductorActualId = conductorId;
    socket.emit('aceptar_oferta', {
        viajeId: viajeActualId,
        clienteId: usuario.id,
        conductorId,
        precioFinal: precio
    });
    document.getElementById('panelSolicitud').style.display = 'none';
    document.getElementById('panelOfertas').style.display = 'none';
    document.getElementById('panelProgreso').style.display = 'block';
    document.getElementById('infoConductorActivo').innerText = `Conductor: ${nombre} | Placa: ${placa} | Tarifa: S/ ${precio}`;
}

// Ver movimiento en tiempo real de la mototaxi en el mapa
socket.on('ubicacion_remota', ({ lat, lng }) => {
    if (!marcadorMoto) {
        marcadorMoto = L.marker([lat, lng]).addTo(map).bindPopup('🛵 Mototaxi');
    } else {
        marcadorMoto.setLatLng([lat, lng]);
    }
});

socket.on('estado_viaje_actualizado', ({ estado }) => {
    document.getElementById('estadoViajeTexto').innerText = `Estado: ${estado.toUpperCase()}`;
    if (estado === 'finalizado') {
        document.getElementById('panelProgreso').style.display = 'none';
        document.getElementById('panelResena').style.display = 'block';
    }
});

async function enviarResena() {
    await fetch('http://localhost:3000/api/viajes/calificar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            viaje_id: viajeActualId,
            evaluador_id: usuario.id,
            evaluado_id: conductorActualId,
            puntuacion: document.getElementById('puntuacionConductor').value,
            comentario: document.getElementById('comentarioConductor').value
        })
    });
    alert('¡Gracias por tu comentario!');
    location.reload();
}

function cerrarSesion() { localStorage.clear(); window.location.href = 'index.html'; }