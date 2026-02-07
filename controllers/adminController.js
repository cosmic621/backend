const db = require('../config/database');

// Obtener todos los usuarios (admin)
exports.getAllUsers = async (req, res) => {
    try {
        console.log('\n👥 Admin obteniendo TODOS los usuarios');
        console.log('Admin ID:', req.userId);

        const [users] = await db.query(`
            SELECT id, name, email, phone, role, created_at, updated_at
            FROM users
            ORDER BY created_at DESC
        `);

        console.log('✅ Total usuarios:', users.length);

        res.json({ 
            users,
            count: users.length 
        });
    } catch (error) {
        console.error('❌ Error obteniendo usuarios:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Obtener un usuario específico (admin)
exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        
        console.log(`\n👤 Admin obteniendo usuario ID: ${id}`);

        const [users] = await db.query(
            'SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE id = ?',
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        console.log('✅ Usuario encontrado:', users[0].name);

        res.json({ user: users[0] });
    } catch (error) {
        console.error('❌ Error obteniendo usuario:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Obtener estadísticas (admin)
exports.getStats = async (req, res) => {
    try {
        console.log('\n📊 Admin obteniendo estadísticas');

        // Total de usuarios (sin contar admins)
        const [users] = await db.query(
            'SELECT COUNT(*) as total FROM users WHERE role != ?',
            ['admin']
        );

        // Total de servicios
        const [services] = await db.query(
            'SELECT COUNT(*) as total FROM services'
        );

        // Servicios pendientes
        const [pending] = await db.query(
            'SELECT COUNT(*) as total FROM services WHERE status IN (?, ?)',
            ['Nuevo', 'En Proceso']
        );

        // Servicios completados
        const [completed] = await db.query(
            'SELECT COUNT(*) as total FROM services WHERE status = ?',
            ['Completado']
        );

        // Servicios por estado
        const [byStatus] = await db.query(`
            SELECT status, COUNT(*) as count
            FROM services
            GROUP BY status
        `);

        // Servicios por prioridad
        const [byPriority] = await db.query(`
            SELECT priority, COUNT(*) as count
            FROM services
            GROUP BY priority
        `);

        const stats = {
            users: users[0].total,
            services: {
                total: services[0].total,
                pending: pending[0].total,
                completed: completed[0].total,
                byStatus: byStatus,
                byPriority: byPriority
            }
        };

        console.log('✅ Estadísticas generadas');

        res.json({ stats });
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};

// Actualizar rol de usuario (admin)
exports.updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        console.log(`\n🔄 Admin actualizando rol del usuario ${id} a: ${role}`);

        // Validar rol
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Rol inválido' });
        }

        const [result] = await db.query(
            'UPDATE users SET role = ? WHERE id = ?',
            [role, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        console.log('✅ Rol actualizado exitosamente');

        res.json({ 
            message: 'Rol actualizado exitosamente',
            user_id: id,
            new_role: role
        });
    } catch (error) {
        console.error('❌ Error actualizando rol:', error);
        res.status(500).json({ error: 'Error en el servidor' });
    }
};