const express = require('express');
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Todas las rutas de admin requieren autenticación de admin
router.use(adminAuth);

// Usuarios
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.patch('/users/:id/role', adminController.updateUserRole);

// Estadísticas
router.get('/stats', adminController.getStats);

module.exports = router;