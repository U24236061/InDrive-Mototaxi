const API_URL = 'http://localhost:3000/api';

function mostrarTab(tab) {
    document.getElementById('formLogin').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('formRegistro').style.display = tab === 'registro' ? 'block' : 'none';
}

function toggleCamposConductor() {
    const rol = document.getElementById('regRol').value;
    document.getElementById('camposConductor').style.display = rol === 'conductor' ? 'block' : 'none';
}

document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPass').value
        })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.mensaje);

    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));

    if (data.usuario.rol === 'cliente') window.location.href = 'cliente.html';
    if (data.usuario.rol === 'conductor') window.location.href = 'conductor.html';
    if (data.usuario.rol === 'admin') window.location.href = 'admin.html';
});

document.getElementById('formRegistro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        rol: document.getElementById('regRol').value,
        nombre: document.getElementById('regNombre').value,
        email: document.getElementById('regEmail').value,
        telefono: document.getElementById('regTelefono').value,
        password: document.getElementById('regPass').value,
        placa_moto: document.getElementById('regPlaca').value,
        licencia: document.getElementById('regLicencia').value,
        modelo_moto: document.getElementById('regModelo').value
    };
    const res = await fetch(`${API_URL}/auth/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    alert(data.mensaje);
    if (res.ok) mostrarTab('login');
});