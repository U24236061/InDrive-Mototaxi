const router = require('express').Router();
const viajeController = require('../controllers/viajeController');

router.post('/calificar', viajeController.calificar);

module.exports = router;
