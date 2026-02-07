const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// Registro de usuario
exports.register = async (req, res) => {
    try {
        console.log('\n📝 Nuevo registro de usuario');
        
        // Validar datos
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('❌ Errores de validación:', errors.array());
            return res.status(400).json({ 
                error: 'Datos inválidos',
                details: errors.array() 
            });
        }

        const { name, email, phone, password } = req.body;
        
        console.log('📧 Email:', email);

        // Verificar si el email ya existe
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            console.log('⚠️ Email ya registrado');
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        // Encriptar contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario
        const [result] = await db.query(
            'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, hashedPassword, 'user']
        );

        const userId = result.insertId;

        // Generar token
        const token = jwt.sign(
            { id: userId, email, role: 'user' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        console.log('✅ Usuario registrado exitosamente - ID:', userId);

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            token,
            user: {
                id: userId,
                name,
                email,
                phone,
                role: 'user'
            }
        });
    } catch (error) {
        console.error('❌ Error en registro:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Login de usuario
exports.login = async (req, res) => {
    try {
        console.log('\n🔐 Intento de login');
        
        const { email, password } = req.body;
        
        console.log('📧 Email:', email);

        // Buscar usuario
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            console.log('⚠️ Usuario no encontrado');
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }

        const user = users[0];

        // Verificar contraseña
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            console.log('⚠️ Contraseña incorrecta');
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }

        // Generar token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        console.log('✅ Login exitoso - Usuario:', user.name, '- Rol:', user.role);

        res.json({
            message: 'Login exitoso',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });
    } catch (error) {
        console.error('❌ Error en login:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Obtener perfil del usuario autenticado
exports.getProfile = async (req, res) => {
    try {
        console.log('\n👤 Obteniendo perfil del usuario:', req.userId);

        const [users] = await db.query(
            'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?',
            [req.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        console.log('✅ Perfil obtenido:', users[0].name);

        res.json({ user: users[0] });
    } catch (error) {
        console.error('❌ Error obteniendo perfil:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Actualizar perfil del usuario
exports.updateProfile = async (req, res) => {
    try {
        console.log('\n📝 Actualizando perfil del usuario:', req.userId);
        
        const { name, phone } = req.body;

        const [result] = await db.query(
            'UPDATE users SET name = ?, phone = ? WHERE id = ?',
            [name, phone, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        // Obtener usuario actualizado
        const [users] = await db.query(
            'SELECT id, name, email, phone, role FROM users WHERE id = ?',
            [req.userId]
        );

        console.log('✅ Perfil actualizado exitosamente');

        res.json({
            message: 'Perfil actualizado exitosamente',
            user: users[0]
        });
    } catch (error) {
        console.error('❌ Error actualizando perfil:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};