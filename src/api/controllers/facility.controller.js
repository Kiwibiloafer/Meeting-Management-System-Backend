const prisma = require('../../config/prisma');

// GET /api/facilities
exports.getAllFacilities = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for facilities menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for facilities' });
    }

    const facilities = await prisma.facility.findMany({
      select: {
        id_facilities: true,
        name: true
      },
      orderBy: {
        name: 'asc'
      }
    });
    res.json(facilities);
  } catch (error) {
    console.error("Error fetching facilities:", error);
    res.status(500).json({ error: "Failed to fetch facilities" });
  }
};

// POST /api/facilities
exports.createFacility = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add permission for facilities menu
    if (permission.add_data !== true) {
      return res.status(403).json({ error: 'No add permission for facilities' });
    }

    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Facility name is required" });
    }
    const facility = await prisma.facility.create({
      data: { name }
    });
    res.status(201).json({ message: "Facility added successfully", facility });
  } catch (error) {
    console.error("Error adding facility:", error);
    res.status(500).json({ error: "Failed to add facility" });
  }
};

// PUT /api/facilities/:id
exports.updateFacility = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for facilities menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for facilities' });
    }

    const id = parseInt(req.params.id);
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Facility name is required" });
    }
    const facility = await prisma.facility.update({
      where: { id_facilities: id },
      data: { name }
    });
    res.json({ message: "Facility updated successfully", facility });
  } catch (error) {
    console.error("Error updating facility:", error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: "Facility not found" });
    }
    res.status(500).json({ error: "Failed to update facility" });
  }
};

// DELETE /api/facilities/:id
exports.deleteFacility = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has remove permission for facilities menu
    if (permission.remove_data !== 2 && permission.remove_data !== 3) {
      return res.status(403).json({ error: 'No remove permission for facilities' });
    }

    const id = parseInt(req.params.id);
    await prisma.facility.delete({
      where: { id_facilities: id }
    });
    res.json({ message: "Facility deleted successfully" });
  } catch (error) {
    console.error("Error deleting facility:", error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: "Facility not found" });
    }
    res.status(500).json({ error: "Failed to delete facility" });
  }
}; 