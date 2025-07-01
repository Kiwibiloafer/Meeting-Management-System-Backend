const jwt = require('jsonwebtoken');
const constants = require('../config/constants');
const { Pool } = require('pg');
const pool = new Pool(constants.DB_CONFIG);

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  console.log('AUTH DEBUG', { authHeader, token });

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, constants.JWT_SECRET);
    
    // Get user data from database, including id_role
    const result = await pool.query(
      'SELECT id_user, name, email, id_role FROM users WHERE id_user = $1',
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Store user data in request object
    req.user = result.rows[0];
    next();
  } catch (error) {
    console.error('AUTH ERROR', error);
    return res.status(403).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticateToken }; 