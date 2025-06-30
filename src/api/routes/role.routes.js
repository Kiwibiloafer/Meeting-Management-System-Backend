const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);
const { authenticateToken } = require('../../middleware/authMiddleware');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT id_role, role_name as name FROM roles ORDER BY id_role');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
});

module.exports = router; 