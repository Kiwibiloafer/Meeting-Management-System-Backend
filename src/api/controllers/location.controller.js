const prisma = require('../../config/prisma');

// GET /api/locations
exports.getAllLocations = async (req, res) => {
  try {
    const locations = await prisma.location.findMany({
      select: {
        id_location: true,
        location: true
      },
      orderBy: {
        location: 'asc'
      }
    });
    res.json(locations);
  } catch (error) {
    console.error("Error fetching locations:", error);
    res.status(500).json({ error: "Failed to fetch locations" });
  }
};

// POST /api/locations
exports.createLocation = async (req, res) => {
  try {
    const { location } = req.body;
    if (!location) {
      return res.status(400).json({ error: "Location name is required" });
    }
    const newLocation = await prisma.location.create({
      data: { location }
    });
    res.status(201).json({ message: "Location added successfully", location: newLocation });
  } catch (error) {
    console.error("Error adding location:", error);
    res.status(500).json({ error: "Failed to add location" });
  }
};

// PUT /api/locations/:id
exports.updateLocation = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { location } = req.body;
    if (!location) {
      return res.status(400).json({ error: "Location name is required" });
    }
    const updatedLocation = await prisma.location.update({
      where: { id_location: id },
      data: { location }
    });
    res.json({ message: "Location updated successfully", location: updatedLocation });
  } catch (error) {
    console.error("Error updating location:", error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: "Location not found" });
    }
    res.status(500).json({ error: "Failed to update location" });
  }
};

// DELETE /api/locations/:id
exports.deleteLocation = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.location.delete({
      where: { id_location: id }
    });
    res.json({ message: "Location deleted successfully" });
  } catch (error) {
    console.error("Error deleting location:", error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: "Location not found" });
    }
    res.status(500).json({ error: "Failed to delete location" });
  }
}; 