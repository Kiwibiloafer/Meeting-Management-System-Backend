const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);

// GET /api/facilities
exports.getAllFacilities = async (req, res) => {
  try {
    const result = await pool.query("SELECT id_facilities, name FROM facilities ORDER BY name ASC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching facilities:", error);
    res.status(500).json({ error: "Failed to fetch facilities" });
  }
};

// POST /api/facilities
exports.createFacility = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Facility name is required" });
    }
    const result = await pool.query(
      "INSERT INTO facilities (name) VALUES ($1) RETURNING *",
      [name]
    );
    res.status(201).json({ message: "Facility added successfully", facility: result.rows[0] });
  } catch (error) {
    console.error("Error adding facility:", error);
    res.status(500).json({ error: "Failed to add facility" });
  }
};

// PUT /api/facilities/:id
exports.updateFacility = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Facility name is required" });
    }
    const result = await pool.query(
      "UPDATE facilities SET name = $1 WHERE id_facilities = $2 RETURNING *",
      [name, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Facility not found" });
    }
    res.json({ message: "Facility updated successfully", facility: result.rows[0] });
  } catch (error) {
    console.error("Error updating facility:", error);
    res.status(500).json({ error: "Failed to update facility" });
  }
};

// DELETE /api/facilities/:id
exports.deleteFacility = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const result = await pool.query(
      "DELETE FROM facilities WHERE id_facilities = $1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Facility not found" });
    }
    res.json({ message: "Facility deleted successfully" });
  } catch (error) {
    console.error("Error deleting facility:", error);
    res.status(500).json({ error: "Failed to delete facility" });
  }
}; 