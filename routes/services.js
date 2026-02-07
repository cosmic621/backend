const express = require('express');
const servicesController = require('../controllers/servicesController');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Crear servicio
router.post('/', auth, servicesController.createService);

// Obtener servicios del usuario
router.get('/my-services', auth, servicesController.getUserServices);

// Obtener todos los servicios (admin)
router.get('/all', adminAuth, servicesController.getAllServices);

// Actualizar estado (admin)
router.patch('/:id/status', adminAuth, servicesController.updateServiceStatus);

module.exports = router;