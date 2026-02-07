const db = require('../config/database');

// Crear servicio
exports.createService = async (req, res) => {
    try {
        const { service_name, description, priority, location } = req.body;
        const userId = req.userId;

        const [result] = await db.query(
            'INSERT INTO services (user_id, service_name, description, priority, location, status) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, service_name, description, priority, location, 'Nuevo']
        );

        res.status(201).json({
            message: 'Servicio creado exitosamente',
            service: {
                id: result.insertId,
                service_name,
                description,
                priority,
                location,
                status: 'Nuevo'
            }
        });
    } catch (error) {
        console.error('Error creando servicio:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Obtener servicios del usuario
exports.getUserServices = async (req, res) => {
    try {
        const [services] = await db.query(
            'SELECT * FROM services WHERE user_id = ? ORDER BY created_at DESC',
            [req.userId]
        );

        res.json({ services });
    } catch (error) {
        console.error('Error obteniendo servicios:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Obtener todos los servicios (admin)
exports.getAllServices = async (req, res) => {
    try {
        const [services] = await db.query(`
            SELECT s.*, u.name as user_name, u.email as user_email, u.phone as user_phone
            FROM services s
            JOIN users u ON s.user_id = u.id
            ORDER BY s.created_at DESC
        `);

        res.json({ services });
    } catch (error) {
        console.error('Error obteniendo servicios:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Actualizar estado de servicio (admin)
exports.updateServiceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await db.query(
            'UPDATE services SET status = ? WHERE id = ?',
            [status, id]
        );

        res.json({ message: 'Estado actualizado exitosamente' });
    } catch (error) {
        console.error('Error actualizando servicio:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};