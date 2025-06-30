const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);

// GET /api/rooms
exports.getAllRooms = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, l.location as location_name,
             COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
      FROM rooms r 
      LEFT JOIN location l ON r.id_location = l.id_location
      LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
        string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
      )
      GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.id_location, l.location, r.status
      ORDER BY r.name ASC
    `);
    res.json(result.rows.map(room => ({
      ...room,
      location: room.location_name,
      location_name: undefined
    })));
  } catch (error) {
    console.error("Error fetching rooms:", error);
    res.status(500).json({ error: "Error fetching rooms" });
  }
};

// GET /api/rooms/available
exports.getAvailableRooms = async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: "Start and end datetime are required" });
    }
    const result = await pool.query(
      `SELECT r.*, l.location as location_name,
              COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
       FROM rooms r 
       LEFT JOIN location l ON r.id_location = l.id_location
       LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
         string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
       )
       WHERE r.id_room NOT IN (
         SELECT DISTINCT m.id_room 
         FROM meetings m 
         WHERE (
           (m.start_datetime <= $1 AND m.end_datetime > $1) OR
           (m.start_datetime < $2 AND m.end_datetime >= $2) OR
           (m.start_datetime >= $1 AND m.end_datetime <= $2)
         )
         AND m.status IN ('confirmed', 'unconfirmed')
       )
       AND r.status = 'available'
       GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.id_location, l.location, r.status
       ORDER BY r.name ASC`,
      [start, end]
    );
    res.json(result.rows.map(room => ({
      ...room,
      location: room.location_name,
      location_name: undefined
    })));
  } catch (error) {
    console.error("Error fetching available rooms:", error);
    res.status(500).json({ error: "Failed to fetch available rooms" });
  }
};

// GET /api/rooms/:id
exports.getRoomById = async (req, res) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: "Invalid room id" });
    }
    const result = await pool.query(
      `SELECT r.*, l.location as location_name,
              COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
       FROM rooms r 
       LEFT JOIN location l ON r.id_location = l.id_location
       LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
         string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
       )
       WHERE r.id_room = $1
       GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.id_location, l.location, r.status`,
      [roomId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Room not found" });
    }
    const room = result.rows[0];
    res.json({
      ...room,
      location: room.location_name,
      location_name: undefined
    });
  } catch (error) {
    console.error("Error fetching room:", error);
    res.status(500).json({ error: "Failed to fetch room" });
  }
};

// POST /api/rooms
exports.createRoom = async (req, res) => {
  try {
    const { name, capacity, id_location, status, id_facilities, id_images } = req.body;
    if (!name || !capacity || !id_location || !status || !id_facilities) {
      return res.status(400).json({ error: "All fields are required" });
    }
    await pool.query(
      `INSERT INTO rooms (name, capacity, id_location, status, id_facilities, id_images)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [name, capacity, id_location, status, id_facilities, id_images || null]
    );
    res.status(201).json({ message: "Room created successfully" });
  } catch (error) {
    console.error("Error creating room:", error);
    res.status(500).json({ error: "Failed to create room" });
  }
};

// PUT /api/rooms/:id
exports.updateRoom = async (req, res) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: "Invalid room id" });
    }
    const { name, capacity, id_location, status, id_facilities, id_images } = req.body;
    if (!name || !capacity || !id_location || !status || !id_facilities) {
      return res.status(400).json({ error: "All fields are required" });
    }
    // Check if room exists
    const checkResult = await pool.query(
      "SELECT * FROM rooms WHERE id_room = $1",
      [roomId]
    );
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: "Room not found" });
    }
    // Update the room
    const result = await pool.query(
      `UPDATE rooms 
       SET name = $1, capacity = $2, id_location = $3, status = $4, id_facilities = $5, id_images = $6
       WHERE id_room = $7
       RETURNING *`,
      [name, capacity, id_location, status, id_facilities, id_images || null, roomId]
    );
    res.json({ 
      message: "Room updated successfully",
      room: result.rows[0]
    });
  } catch (error) {
    console.error("Error updating room:", error);
    res.status(500).json({ error: "Failed to update room" });
  }
};

// DELETE /api/rooms/:id
exports.deleteRoom = async (req, res) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      return res.status(400).json({ error: "Invalid room id" });
    }
    // Check if room exists
    const roomCheck = await pool.query(
      "SELECT * FROM rooms WHERE id_room = $1",
      [roomId]
    );
    if (roomCheck.rows.length === 0) {
      return res.status(404).json({ error: "Room not found" });
    }
    // Check if room has any meetings
    const meetingCheck = await pool.query(
      "SELECT * FROM meetings WHERE id_room = $1",
      [roomId]
    );
    if (meetingCheck.rows.length > 0) {
      return res.status(400).json({ 
        error: "Cannot delete room. Room has associated meetings. Please delete or reschedule meetings first." 
      });
    }
    // Delete the room
    const deleteResult = await pool.query(
      "DELETE FROM rooms WHERE id_room = $1 RETURNING *",
      [roomId]
    );
    if (deleteResult.rows.length === 0) {
      return res.status(500).json({ error: "Failed to delete room" });
    }
    res.json({ 
      message: "Room deleted successfully",
      deletedRoom: deleteResult.rows[0]
    });
  } catch (error) {
    console.error("Error deleting room:", error);
    res.status(500).json({ error: "Failed to delete room" });
  }
}; 