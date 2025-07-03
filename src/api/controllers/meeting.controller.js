const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);

// GET /api/meetings
exports.getAllMeetings = async (req, res) => {
  try {
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    let result;
    if (permission.view_data === 3) {
      result = await pool.query(
        `SELECT m.*, r.name as room_name, u.name as pic_name
         FROM meetings m 
         JOIN rooms r ON m.id_room = r.id_room 
         JOIN users u ON m.id_user = u.id_user 
         WHERE m.id_user = $1
         ORDER BY m.start_datetime DESC`,
        [req.user.id_user]
      );
    } else if (permission.view_data === 2) {
      result = await pool.query(
        `SELECT m.*, r.name as room_name, u.name as pic_name
         FROM meetings m 
         JOIN rooms r ON m.id_room = r.id_room 
         JOIN users u ON m.id_user = u.id_user 
         ORDER BY m.start_datetime DESC`
      );
    } else {
      return res.status(403).json({ error: 'No view permission' });
    }
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching meetings:", error);
    res.status(500).json({ error: "Error fetching meetings" });
  }
};

// GET /api/meetings/by-date
exports.getMeetingsByDate = async (req, res) => {
  let { date } = req.query;
  if (Array.isArray(date)) date = date[0];
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ error: 'Date is required' });
  }
  try {
    const result = await pool.query(
      `SELECT * FROM meetings WHERE start_datetime::date = $1 AND status IN ('confirmed', 'unconfirmed')`,
      [date]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching meetings by date:', error);
    res.status(500).json({ error: 'Failed to fetch meetings by date' });
  }
};

// GET /api/meetings/schedule
exports.getMeetingSchedule = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        m.id_meeting, m.title, m.description, m.start_datetime, m.end_datetime,
        r.name as room_name,
        u.name as pic_name,
        m.status
       FROM meetings m
       LEFT JOIN rooms r ON m.id_room = r.id_room
       LEFT JOIN users u ON m.id_user = u.id_user
       WHERE m.start_datetime >= CURRENT_TIMESTAMP
       AND m.status = 'confirmed'
       ORDER BY m.start_datetime ASC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching meeting schedule:", error);
    res.status(500).json({ error: "Failed to fetch meeting schedule" });
  }
};

// GET /api/meetings/:id
exports.getMeetingById = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }
    const result = await pool.query(
      `SELECT m.*, r.name as room_name, u.name as pic_name
       FROM meetings m
       LEFT JOIN rooms r ON m.id_room = r.id_room
       LEFT JOIN users u ON m.id_user = u.id_user
       WHERE m.id_meeting = $1`,
      [meetingId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Meeting not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching meeting:", error);
    res.status(500).json({ error: "Failed to fetch meeting" });
  }
};

// POST /api/meetings
exports.createMeeting = async (req, res) => {
  try {
    const { title, description, start_datetime, end_datetime, id_room, participants, external } = req.body;
    if (!title || !description || !start_datetime || !end_datetime || !id_room || participants === undefined) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const roomCheck = await pool.query(
      `SELECT * FROM meetings 
       WHERE id_room = $1 
       AND status IN ('confirmed', 'unconfirmed')
       AND (
         (start_datetime <= $2 AND end_datetime > $2)
         OR (start_datetime < $3 AND end_datetime >= $3)
         OR (start_datetime >= $2 AND end_datetime <= $3)
       )`,
      [id_room, start_datetime, end_datetime]
    );
    if (roomCheck.rows.length > 0) {
      return res.status(400).json({ error: "Room is not available for the selected time" });
    }
    const result = await pool.query(
      `INSERT INTO meetings 
       (title, description, start_datetime, end_datetime, id_room, id_user, status, participants, external) 
       VALUES ($1, $2, $3, $4, $5, $6, 'unconfirmed', $7, $8) 
       RETURNING *`,
      [title, description, start_datetime, end_datetime, id_room, req.user.id_user, participants, external || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating meeting:", error);
    res.status(500).json({ error: "Failed to create meeting" });
  }
};

// PUT /api/meetings/:id
exports.updateMeeting = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }
    const { title, description, start_datetime, end_datetime, id_room, participants, external } = req.body;
    if (!title || !description || !start_datetime || !end_datetime || !id_room || participants === undefined) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    let checkResult;
    if (permission.modify_data === 3) {
      checkResult = await pool.query(
        "SELECT * FROM meetings WHERE id_meeting = $1 AND id_user = $2",
        [meetingId, req.user.id_user]
      );
    } else if (permission.modify_data === 2) {
      checkResult = await pool.query(
        "SELECT * FROM meetings WHERE id_meeting = $1",
        [meetingId]
      );
    } else {
      return res.status(403).json({ error: 'No modify permission' });
    }
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: "Meeting not found or you don't have permission to update it" });
    }
    // Cek ketersediaan ruangan
    const roomCheck = await pool.query(
      `SELECT * FROM meetings 
       WHERE id_room = $1 
       AND id_meeting != $2
       AND status IN ('confirmed', 'unconfirmed')
       AND (
         (start_datetime <= $3 AND end_datetime > $3)
         OR (start_datetime < $4 AND end_datetime >= $4)
         OR (start_datetime >= $3 AND end_datetime <= $4)
       )`,
      [id_room, meetingId, start_datetime, end_datetime]
    );
    if (roomCheck.rows.length > 0) {
      return res.status(400).json({ error: "Room is not available for the selected time" });
    }
    // Update meeting
    const result = await pool.query(
      `UPDATE meetings 
       SET title = $1, 
           description = $2, 
           start_datetime = $3, 
           end_datetime = $4, 
           id_room = $5,
           participants = $6,
           external = $7
       WHERE id_meeting = $8
       RETURNING *`,
      [title, description, start_datetime, end_datetime, id_room, participants, external, meetingId]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating meeting:", error);
    res.status(500).json({ error: "Failed to update meeting" });
  }
};

// PUT /api/meetings/:id/status
exports.updateMeetingStatus = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    const { status } = req.body;
    if (isNaN(meetingId) || !['confirmed', 'canceled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid meeting id or status' });
    }
    // Only allow update if current status is unconfirmed
    const checkResult = await pool.query('SELECT status FROM meetings WHERE id_meeting = $1', [meetingId]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    if (checkResult.rows[0].status !== 'unconfirmed') {
      return res.status(400).json({ error: 'Only unconfirmed meetings can be updated' });
    }
    const result = await pool.query(
      'UPDATE meetings SET status = $1 WHERE id_meeting = $2 RETURNING *',
      [status, meetingId]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating meeting status:', error);
    res.status(500).json({ error: 'Failed to update meeting status' });
  }
};

// PUT /api/meetings/:id/cancel
exports.cancelMeeting = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    const userId = req.user.id_user;
    // Check if meeting exists and belongs to the user
    const checkResult = await pool.query(
      "SELECT * FROM meetings WHERE id_meeting = $1 AND id_user = $2",
      [meetingId, userId]
    );
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ 
        error: "Meeting not found or you don't have permission to cancel it" 
      });
    }
    // Update meeting status to cancelled
    const result = await pool.query(
      "UPDATE meetings SET status = 'canceled' WHERE id_meeting = $1 AND id_user = $2 RETURNING *",
      [meetingId, userId]
    );
    if (result.rows.length === 0) {
      return res.status(500).json({ error: "Failed to cancel meeting" });
    }
    res.json({ 
      message: "Meeting cancelled successfully",
      meeting: result.rows[0]
    });
  } catch (error) {
    console.error("Error cancelling meeting:", error);
    res.status(500).json({ error: "Failed to cancel meeting" });
  }
};

// DELETE /api/meetings/:id
exports.deleteMeeting = async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }
    const permission = req.permission;
    if (!permission) {
      return res.status(403).json({ error: 'No permission' });
    }
    let checkResult;
    if (permission.remove_data === 3) {
      checkResult = await pool.query(
        "SELECT * FROM meetings WHERE id_meeting = $1 AND id_user = $2",
        [meetingId, req.user.id_user]
      );
    } else if (permission.remove_data === 2) {
      checkResult = await pool.query(
        "SELECT * FROM meetings WHERE id_meeting = $1",
        [meetingId]
      );
    } else {
      return res.status(403).json({ error: 'No remove permission' });
    }
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: "Meeting not found or you don't have permission to delete it" });
    }
    // Ambil id_menu untuk 'meetings'
    const menuResult = await pool.query("SELECT id_menu FROM menu WHERE menu = 'meetings'");
    if (menuResult.rows.length === 0) {
      return res.status(500).json({ error: "Menu 'meetings' not found" });
    }
    const idMenu = menuResult.rows[0].id_menu;

    // Cek permission remove_data
    const permResult = await pool.query(
      `SELECT remove_data FROM permission WHERE id_role = $1 AND id_menu = $2`,
      [req.user.id_role, idMenu]
    );
    const canRemoveAny = permResult.rows.length > 0 && permResult.rows[0].remove_data === true;

    // Start a transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Hapus meeting
      const deleteResult = await client.query(
        canRemoveAny
          ? "DELETE FROM meetings WHERE id_meeting = $1 RETURNING *"
          : "DELETE FROM meetings WHERE id_meeting = $1 AND id_user = $2 RETURNING *",
        canRemoveAny ? [meetingId] : [meetingId, req.user.id_user]
      );
      await client.query('COMMIT');
      if (deleteResult.rows.length === 0) {
        return res.status(500).json({ 
          error: "Failed to delete meeting",
          details: "Meeting was found but could not be deleted"
        });
      }
      res.json({ 
        message: "Meeting and all related data deleted successfully",
        deletedMeeting: deleteResult.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error in delete meeting:", error);
    res.status(500).json({ 
      error: "Failed to delete meeting",
      details: error.message 
    });
  }
}; 