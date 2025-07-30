const prisma = require('../../config/prisma');

// GET /api/locations
exports.getAllLocations = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has view permission for locations menu
    if (permission.view_data !== 2 && permission.view_data !== 3) {
      return res.status(403).json({ error: 'No view permission for locations' });
    }

    const locations = await prisma.location.findMany({
      select: {
        id_location: true,
        location: true,
        floor: true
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
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has add permission for locations menu
    if (permission.add_data !== true) {
      return res.status(403).json({ error: 'No add permission for locations' });
    }

    const { location, floor } = req.body;
    if (!location) {
      return res.status(400).json({ error: "Location name is required" });
    }
    const newLocation = await prisma.location.create({
      data: { 
        location,
        floor: floor || null
      }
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
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has modify permission for locations menu
    if (permission.modify_data !== 2 && permission.modify_data !== 3) {
      return res.status(403).json({ error: 'No modify permission for locations' });
    }

    const id = parseInt(req.params.id);
    const { location, floor } = req.body;
    if (!location) {
      return res.status(400).json({ error: "Location name is required" });
    }
    const updatedLocation = await prisma.location.update({
      where: { id_location: id },
      data: { 
        location,
        floor: floor || null
      }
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
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }

    // Check if user has remove permission for locations menu
    if (permission.remove_data !== 2 && permission.remove_data !== 3) {
      return res.status(403).json({ error: 'No remove permission for locations' });
    }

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