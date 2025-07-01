const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), async (req, res) => {
  try {
    const result = await pool.query('SELECT id_department, name FROM departments ORDER BY id_department');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
});

module.exports = router; 