const prisma = require('../../config/prisma');

// GET /api/units
exports.getAllUnits = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for units menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for units' });
    }

    const units = await prisma.unit.findMany({
      select: {
        id_unit: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        id_unit: 'asc'
      }
    });
    res.json(units);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch units' });
  }
};

// GET /api/units/:id
exports.getUnitById = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for units menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for units' });
    }

    const id = parseInt(req.params.id);
    const unit = await prisma.unit.findUnique({
      where: { id_unit: id },
      select: {
        id_unit: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true
      }
    });
    if (!unit) return res.status(404).json({ error: 'Unit not found' });
    res.json(unit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch unit' });
  }
};

// POST /api/units
exports.createUnit = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add permission for units menu
    if (permission.add_data !== true) {
      return res.status(403).json({ error: 'No add permission for units' });
    }

    const { name, description } = req.body;
    const unit = await prisma.unit.create({
      data: { name, description },
      select: {
        id_unit: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true
      }
    });
    res.status(201).json(unit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create unit' });
  }
};

// PUT /api/units/:id
exports.updateUnit = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for units menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for units' });
    }

    const id = parseInt(req.params.id);
    const { name, description } = req.body;
    const unit = await prisma.unit.update({
      where: { id_unit: id },
      data: { name, description },
      select: {
        id_unit: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true
      }
    });
    res.json(unit);
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') return res.status(404).json({ error: 'Unit not found' });
    res.status(500).json({ error: 'Failed to update unit' });
  }
};

// DELETE /api/units/:id
exports.deleteUnit = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has remove permission for units menu
    if (permission.remove_data !== 2 && permission.remove_data !== 3) {
      return res.status(403).json({ error: 'No remove permission for units' });
    }

    const id = parseInt(req.params.id);
    await prisma.unit.delete({ where: { id_unit: id } });
    res.json({ message: 'Unit deleted' });
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') return res.status(404).json({ error: 'Unit not found' });
    res.status(500).json({ error: 'Failed to delete unit' });
  }
}; 