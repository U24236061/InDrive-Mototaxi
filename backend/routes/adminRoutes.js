const router = require('express').Router();
const adminController = require('../controllers/adminController');

router.get('/usuarios', adminController.obtenerUsuarios);
router.put('/usuarios/:id/estado', adminController.actualizarEstadoUsuario);

module.exports = router;