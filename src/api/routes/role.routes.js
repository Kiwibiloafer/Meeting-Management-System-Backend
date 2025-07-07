const express = require('express');
const router = express.Router();
const prisma = require('../../config/prisma');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

// Get all roles
router.get('/', authenticateToken, checkPermission('view'), async (req, res) => {
  try {
    const roles = await prisma.role.findMany({
      select: { id_role: true, role_name: true },
      orderBy: { id_role: 'asc' }
    });
    res.json(roles.map(r => ({ id_role: r.id_role, name: r.role_name })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
});

// Get role by id
router.get('/:id', authenticateToken, checkPermission('view'), async (req, res) => {
  try {
    const { id } = req.params;
    const role = await prisma.role.findUnique({
      where: { id_role: parseInt(id) },
      select: { id_role: true, role_name: true }
    });
    if (!role) {
      return res.status(404).json({ error: 'Role not found' });
    }
    res.json({ id_role: role.id_role, name: role.role_name });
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
    const newRole = await prisma.role.create({
      data: { role_name: name },
      select: { id_role: true, role_name: true }
    });
    res.status(201).json({ id_role: newRole.id_role, name: newRole.role_name });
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
    const updatedRole = await prisma.role.update({
      where: { id_role: parseInt(id) },
      data: { role_name: name },
      select: { id_role: true, role_name: true }
    });
    res.json({ id_role: updatedRole.id_role, name: updatedRole.role_name });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Role not found' });
    }
    res.status(500).json({ error: 'Failed to update role' });
  }
});

module.exports = router; 