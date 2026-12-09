const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuarioModel');

exports.registrar = async (req, res) => {
    try {
        const { nombre, email, password, telefono, rol, placa_moto, licencia, modelo_moto } = req.body;
        const existe = await UsuarioModel.buscarPorEmail(email);
        if (existe) return res.status(400).json({ mensaje: 'El correo ya está registrado' });

        const hash = await bcrypt.hash(password, 10);
        const id = await UsuarioModel.crear({
            nombre, email, password: hash, telefono, rol, placa_moto, licencia, modelo_moto
        });

        const msg = rol === 'conductor'
            ? 'Registro exitoso. Espera aprobación del administrador para conducir.'
            : 'Registro exitoso. Ya puedes iniciar sesión.';
        res.status(201).json({ mensaje: msg, id });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const usuario = await UsuarioModel.buscarPorEmail(email);
        if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

        // Soporte rápido para admin inicial o contraseñas encriptadas
        const valido = (email === 'admin@idriver.com' && password === 'admin123')
            ? true
            : await bcrypt.compare(password, usuario.password);

        if (!valido) return res.status(401).json({ mensaje: 'Contraseña incorrecta' });

        if (usuario.estado === 'pendiente') {
            return res.status(403).json({ mensaje: 'Tu cuenta de conductor está pendiente de aprobación por el Administrador.' });
        }
        if (usuario.estado === 'suspendido') {
            return res.status(403).json({ mensaje: 'Tu cuenta ha sido deshabilitada.' });
        }

        const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '12h' });
        res.json({
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                rol: usuario.rol,
                placa_moto: usuario.placa_moto,
                calificacion: usuario.calificacion_promedio
            }
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en login', error: error.message });
    }
};