const jwt = require('jsonwebtoken');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ error: 'No autorizado - Token no proporcionado' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        req.userRole = decoded.role;
        
        next();
    } catch (error) {
        console.error('Error en auth:', error.message);
        res.status(401).json({ error: 'Token inválido' });
    }
};

const adminAuth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ error: 'No autorizado - Token no proporcionado' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        req.userRole = decoded.role;
        
        if (req.userRole !== 'admin') {
            return res.status(403).json({ error: 'Acceso denegado. Solo administradores.' });
        }
        
        next();
    } catch (error) {
        console.error('Error en adminAuth:', error.message);
        res.status(401).json({ error: 'Token inválido' });
    }
};

module.exports = { auth, adminAuth };