const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Registro
router.post('/register', [
    body('name').notEmpty().withMessage('El nombre es requerido'),
    body('email').isEmail().withMessage('Email inválido'),
    body('phone').notEmpty().withMessage('El teléfono es requerido'),
    body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
], authController.register);

// Login
router.post('/login', authController.login);

// Obtener perfil (requiere autenticación)
router.get('/profile', auth, authController.getProfile);

// Actualizar perfil (requiere autenticación)
router.put('/profile', auth, authController.updateProfile);

module.exports = router;