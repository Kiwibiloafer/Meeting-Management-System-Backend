const prisma = require('../../config/prisma');

// GET /api/departments
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await prisma.department.findMany({
      select: {
        id_department: true,
        name: true,
        description: true
      },
      orderBy: {
        id_department: 'asc'
      }
    });
    res.json(departments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
};

// GET /api/departments/:id
exports.getDepartmentById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const department = await prisma.department.findUnique({
      where: { id_department: id },
      select: {
        id_department: true,
        name: true,
        description: true
      }
    });
    if (!department) return res.status(404).json({ error: 'Department not found' });
    res.json(department);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch department' });
  }
};

// POST /api/departments
exports.createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) return res.status(400).json({ error: 'Name and description are required' });
    const department = await prisma.department.create({
      data: { name, description },
      select: {
        id_department: true,
        name: true,
        description: true
      }
    });
    res.status(201).json(department);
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
    const department = await prisma.department.update({
      where: { id_department: id },
      data: { name, description },
      select: {
        id_department: true,
        name: true,
        description: true
      }
    });
    res.json(department);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Department not found' });
    }
    res.status(500).json({ error: 'Failed to update department' });
  }
};

// DELETE /api/departments/:id
exports.deleteDepartment = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.department.delete({
      where: { id_department: id }
    });
    res.json({ message: 'Department deleted' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Department not found' });
    }
    res.status(500).json({ error: 'Failed to delete department' });
  }
}; 