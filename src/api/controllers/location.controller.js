const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);

// GET /api/locations
exports.getAllLocations = async (req, res) => {
  try {
    const result = await pool.query("SELECT id_location, location FROM location ORDER BY location ASC");
    res.json(result.rows);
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
    const result = await pool.query(
      "INSERT INTO location (location) VALUES ($1) RETURNING *",
      [location]
    );
    res.status(201).json({ message: "Location added successfully", location: result.rows[0] });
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
    const result = await pool.query(
      "UPDATE location SET location = $1 WHERE id_location = $2 RETURNING *",
      [location, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Location not found" });
    }
    res.json({ message: "Location updated successfully", location: result.rows[0] });
  } catch (error) {
    console.error("Error updating location:", error);
    res.status(500).json({ error: "Failed to update location" });
  }
};

// DELETE /api/locations/:id
exports.deleteLocation = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query(
      "DELETE FROM location WHERE id_location = $1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Location not found" });
    }
    res.json({ message: "Location deleted successfully" });
  } catch (error) {
    console.error("Error deleting location:", error);
    res.status(500).json({ error: "Failed to delete location" });
  }
}; 