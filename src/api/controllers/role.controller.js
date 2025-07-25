const prisma = require('../../config/prisma');

// Get all roles
exports.getAllRoles = async (req, res) => {
  try {
    const roles = await prisma.role.findMany({
      select: { id_role: true, role_name: true },
      orderBy: { id_role: 'asc' }
    });
    res.json(roles.map(r => ({ id_role: r.id_role, name: r.role_name })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
};

// Get role by id
exports.getRoleById = async (req, res) => {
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
};

// Add new role
exports.createRole = async (req, res) => {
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
};

// Update role
exports.updateRole = async (req, res) => {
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
};

// Delete role
exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.role.delete({
      where: { id_role: parseInt(id) }
    });
    res.json({ message: 'Role deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Role not found' });
    }
    res.status(500).json({ error: 'Failed to delete role' });
  }
}; 