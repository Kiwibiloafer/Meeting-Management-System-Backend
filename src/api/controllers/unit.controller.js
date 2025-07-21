const prisma = require('../../config/prisma');

// GET /api/units
exports.getAllUnits = async (req, res) => {
  try {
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
    const id = parseInt(req.params.id);
    await prisma.unit.delete({ where: { id_unit: id } });
    res.json({ message: 'Unit deleted' });
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') return res.status(404).json({ error: 'Unit not found' });
    res.status(500).json({ error: 'Failed to delete unit' });
  }
}; 