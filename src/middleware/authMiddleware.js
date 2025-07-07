const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const prisma = require('../config/prisma');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  console.log('AUTH DEBUG', { authHeader, token });

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Get user data from database, including id_role
    const user = await prisma.user.findUnique({
      where: { id_user: decoded.id },
      select: { id_user: true, name: true, email: true, id_role: true }
    });
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('AUTH ERROR', error);
    return res.status(403).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticateToken }; 