// frontend/js/admin.js
const usuario = JSON.parse(localStorage.getItem('usuario'));
if (!usuario || usuario.rol !== 'admin') window.location.href = 'index.html';

async function cargarUsuarios() {
    const res = await fetch('http://localhost:3000/api/admin/usuarios');
    const lista = await res.json();
    const tbody = document.getElementById('tablaUsuarios');
    tbody.innerHTML = '';

    lista.forEach(u => {
        if (u.rol === 'admin') return;
        const datosMoto = u.rol === 'conductor' ? `${u.placa_moto} / Lic: ${u.licencia}` : 'N/A';
        tbody.innerHTML += `
            <tr>
                <td>${u.id}</td>
                <td><b>${u.nombre}</b><br><small>${u.email}</small></td>
                <td>${u.rol.toUpperCase()}</td>
                <td>${u.telefono}</td>
                <td>${datosMoto}</td>
                <td>⭐ ${u.calificacion_promedio}</td>
                <td><span class="badge-${u.estado}">${u.estado.toUpperCase()}</span></td>
                <td>
                    <button class="btn-azul" onclick="cambiarEstado(${u.id}, 'activo')">Aprobar / Activar</button>
                    <button class="btn-rojo" onclick="cambiarEstado(${u.id}, 'suspendido')">Deshabilitar</button>
                </td>
            </tr>
        `;
    });
}

async function cambiarEstado(id, estado) {
    await fetch(`http://localhost:3000/api/admin/usuarios/${id}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado })
    });
    cargarUsuarios();
}

function cerrarSesion() { localStorage.clear(); window.location.href = 'index.html'; }
cargarUsuarios();mysql -u root -p < "C:\Users\INTEL I7 GEN 13\Documents\GitHub\InDrive-Mototaxi\database\schema.sql"