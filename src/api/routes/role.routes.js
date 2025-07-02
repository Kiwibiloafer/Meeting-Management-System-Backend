const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), async (req, res) => {
  try {
    const result = await pool.query('SELECT id_role, role_name as name FROM roles ORDER BY id_role');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
});

// Get role by id
router.get('/:id', authenticateToken, checkPermission('view'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id_role, role_name as name FROM roles WHERE id_role = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Role not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch role' });
  }
});

// Add new role
router.post('/', authenticateToken, checkPermission('add'), async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Role name is required' });
    }
    const result = await pool.query(
      'INSERT INTO roles (role_name) VALUES ($1) RETURNING id_role, role_name as name',
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create role' });
  }
});

// Update role
router.put('/:id', authenticateToken, checkPermission('modify'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Role name is required' });
    }
    const result = await pool.query(
      'UPDATE roles SET role_name = $1 WHERE id_role = $2 RETURNING id_role, role_name as name',
      [name, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Role not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update role' });
  }
});

module.exports = router; 