const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);

// GET /api/departments
exports.getAllDepartments = async (req, res) => {
  try {
    const result = await pool.query('SELECT id_department, name, description FROM departments ORDER BY id_department');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
};

// GET /api/departments/:id
exports.getDepartmentById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query('SELECT id_department, name, description FROM departments WHERE id_department = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Department not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch department' });
  }
};

// POST /api/departments
exports.createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) return res.status(400).json({ error: 'Name and description are required' });
    const result = await pool.query('INSERT INTO departments (name, description) VALUES ($1, $2) RETURNING id_department, name, description', [name, description]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create department' });
  }
};

// PUT /api/departments/:id
exports.updateDepartment = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, description } = req.body;
    if (!name || !description) return res.status(400).json({ error: 'Name and description are required' });
    const result = await pool.query('UPDATE departments SET name = $1, description = $2 WHERE id_department = $3 RETURNING id_department, name, description', [name, description, id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Department not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update department' });
  }
};

// DELETE /api/departments/:id
exports.deleteDepartment = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query('DELETE FROM departments WHERE id_department = $1 RETURNING id_department', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Department not found' });
    res.json({ message: 'Department deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete department' });
  }
}; 