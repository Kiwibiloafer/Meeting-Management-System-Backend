const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { Pool } = require('pg');
const constants = require("./src/config/constants");
const app = express();
const port = constants.PORT;

// Create database pool using constants
const pool = new Pool(constants.DB_CONFIG);

// CORS configuration
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  exposedHeaders: ["Content-Range", "X-Content-Range"],
  maxAge: 600 // Cache preflight request for 10 minutes
}));

app.use(express.json());

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to the database:", err);
    return;
  }
  console.log("Successfully connected to database");
  release();
});

const JWT_SECRET = constants.JWT_SECRET;

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid token." });
    }
    req.user = user;
    next();
  });
};

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, NIPP, username, phone, id_department, id_role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (name, email, password, NIPP, username, phone, id_department, id_role, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active') RETURNING *",
      [name, email, hashedPassword, NIPP, username, phone, id_department, id_role]
    );
    const token = jwt.sign({ id: result.rows[0].id_user }, JWT_SECRET);
    res.json({ token });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Error registering user" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id_user }, JWT_SECRET);
    res.json({ token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Error logging in" });
  }
});

app.get("/api/meetings", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, r.name as room_name, u.name as pic_name
       FROM meetings m 
       JOIN rooms r ON m.id_room = r.id_room 
       JOIN users u ON m.id_user = u.id_user 
       ORDER BY m.start_datetime DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching meetings:", error);
    if (error.code === '42P01') {
      res.status(500).json({ error: "Database table not found" });
    } else if (error.code === '23505') {
      res.status(400).json({ error: "Duplicate entry" });
    } else {
      res.status(500).json({ error: "Error fetching meetings" });
    }
  }
});

app.post("/api/meetings", authenticateToken, async (req, res) => {
  try {
    const { title, description, start_datetime, end_datetime, id_room, participants } = req.body;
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
       (title, description, start_datetime, end_datetime, id_room, id_user, status, participants) 
       VALUES ($1, $2, $3, $4, $5, $6, 'unconfirmed', $7) 
       RETURNING *`,
      [title, description, start_datetime, end_datetime, id_room, req.user.id, participants]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating meeting:", error);
    res.status(500).json({ error: "Failed to create meeting" });
  }
});

app.get("/api/rooms", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, 
             COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
      FROM rooms r 
      LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
        string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
      )
      GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.location, r.status
      ORDER BY r.name ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching rooms:", error);
    res.status(500).json({ error: "Error fetching rooms" });
  }
});

// Delete room endpoint
app.delete("/api/rooms/:id", authenticateToken, async (req, res) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      console.error('Invalid room id (DELETE):', req.params.id);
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
});

// Dashboard endpoints
app.get("/api/dashboard/upcoming-meetings", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, r.name as room_name, u.email as organizer_email
       FROM meetings m 
       JOIN rooms r ON m.id_room = r.id_room 
       JOIN users u ON m.id_user = u.id_user 
       WHERE m.start_datetime > NOW() 
       AND m.status = 'confirmed'
       ORDER BY m.start_datetime ASC 
       LIMIT 5`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching upcoming meetings:", error);
    res.status(500).json({ error: "Error fetching upcoming meetings" });
  }
});

app.get("/api/dashboard/today-meetings", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, r.name as room_name, u.email as organizer_email
       FROM meetings m 
       JOIN rooms r ON m.id_room = r.id_room 
       JOIN users u ON m.id_user = u.id_user 
       WHERE DATE(m.start_datetime) = CURRENT_DATE 
       AND m.status = 'confirmed'
       ORDER BY m.start_datetime ASC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching today's meetings:", error);
    res.status(500).json({ error: "Error fetching today's meetings" });
  }
});

app.get("/api/dashboard/available-rooms", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
             COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
       FROM rooms r 
       LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
         string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
       )
       WHERE r.status = 'available' 
       GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.location, r.status
       ORDER BY r.name ASC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching available rooms:", error);
    res.status(500).json({ error: "Error fetching available rooms" });
  }
});

// Delete meeting endpoint
app.delete("/api/meetings/:id", authenticateToken, async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      console.error('Invalid meeting id (DELETE):', req.params.id);
      return res.status(400).json({ error: "Invalid meeting id" });
    }
    const userId = req.user.id;

    console.log('Delete request received:', {
      meetingId,
      userId,
      headers: req.headers,
      body: req.body,
      user: req.user
    });

    // First check if the meeting exists and belongs to the user
    const checkResult = await pool.query(
      "SELECT * FROM meetings WHERE id_meeting = $1 AND id_user = $2",
      [meetingId, userId]
    );

    console.log('Check result:', {
      found: checkResult.rows.length > 0,
      meeting: checkResult.rows[0]
    });

    if (checkResult.rows.length === 0) {
      console.log('Meeting not found or unauthorized:', { meetingId, userId });
      return res.status(404).json({ 
        error: "Meeting not found or you don't have permission to delete it" 
      });
    }

    // Start a transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Delete all related records
      console.log('Deleting related records for meeting:', meetingId);

      // Finally delete the meeting
      const deleteResult = await client.query(
        "DELETE FROM meetings WHERE id_meeting = $1 AND id_user = $2 RETURNING *",
        [meetingId, userId]
      );

      await client.query('COMMIT');

      console.log('Delete result:', {
        success: deleteResult.rows.length > 0,
        deletedMeeting: deleteResult.rows[0]
      });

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
    console.error("Error in delete meeting:", {
      error: error.message,
      stack: error.stack,
      code: error.code,
      detail: error.detail,
      hint: error.hint,
      position: error.position,
      where: error.where
    });
    res.status(500).json({ 
      error: "Failed to delete meeting",
      details: error.message 
    });
  }
});

// Get available rooms based on datetime
app.get("/api/rooms/available", authenticateToken, async (req, res) => {
  try {
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({ error: "Start and end datetime are required" });
    }

    // Get all rooms that are not booked during the specified time
    const result = await pool.query(
      `SELECT r.*, 
             COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
       FROM rooms r 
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
       GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.location, r.status
       ORDER BY r.name ASC`,
      [start, end]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching available rooms:", error);
    res.status(500).json({ error: "Failed to fetch available rooms" });
  }
});

// Get all users
app.get("/api/users", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id_user,
        u.name,
        u.email,
        u.phone,
        u.status,
        u.last_login,
        u.NIPP,
        u.username,
        d.name as department_name,
        r.role_name as role_name
      FROM users u
      LEFT JOIN departments d ON u.id_department = d.id_department
      LEFT JOIN roles r ON u.id_role = r.id_role
      ORDER BY u.name ASC
    `);
    console.log('Fetched users:', result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Test endpoint
app.get("/test", (req, res) => {
  res.json({ message: "Server is running" });
});

// Dummy data endpoint untuk testing
app.post("/api/dummy/fill-rooms", authenticateToken, async (req, res) => {
  try {
    // Update rooms dengan facilities yang sesuai
    await pool.query("UPDATE rooms SET id_facilities = '1,2' WHERE id_room = 1"); // Meeting Room A: Projector + Whiteboard
    await pool.query("UPDATE rooms SET id_facilities = '2,3,4' WHERE id_room = 2"); // Meeting Room B: Whiteboard + Video Conference + AC
    await pool.query("UPDATE rooms SET id_facilities = '3,4' WHERE id_room = 3"); // Meeting Room C: Video Conference + AC
    
    res.json({ message: "Rooms facilities updated successfully" });
  } catch (error) {
    console.error("Error updating rooms:", error);
    res.status(500).json({ error: "Failed to update rooms" });
  }
});

app.post("/api/users", authenticateToken, async (req, res) => {
  try {
    const { name, email, password, phone, id_department, id_role, NIPP, username } = req.body;

    // Validate required fields
    if (!name || !email || !password || !phone || !id_department || !id_role || !NIPP || !username) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if email already exists
    const emailCheck = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = await pool.query(
      `INSERT INTO users 
       (name, email, password, phone, id_department, id_role, NIPP, username, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active') 
       RETURNING id_user, name, email, phone, id_department, id_role, NIPP, username, status`,
      [name, email, hashedPassword, phone, id_department, id_role, NIPP, username]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

// Get meeting schedule
app.get("/api/meetings/schedule", authenticateToken, async (req, res) => {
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
});

// Cancel meeting endpoint
app.put("/api/meetings/:id/cancel", authenticateToken, async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    const userId = req.user.id;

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
});

// Get all departments
app.get("/api/departments", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT id_department, name, description FROM departments ORDER BY name ASC");
    console.log('Fetched departments:', result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching departments:", error);
    res.status(500).json({ error: "Failed to fetch departments" });
  }
});

// Get all roles
app.get("/api/roles", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT id_role, role_name as name FROM roles ORDER BY role_name ASC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching roles:", error);
    res.status(500).json({ error: "Failed to fetch roles" });
  }
});

// Get all facilities
app.get("/api/facilities", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT id_facilities, name FROM facilities ORDER BY name ASC");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching facilities:", error);
    res.status(500).json({ error: "Failed to fetch facilities" });
  }
});

// Tambah facility
app.post("/api/facilities", authenticateToken, async (req, res) => {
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
});

// Update facility
app.put("/api/facilities/:id", authenticateToken, async (req, res) => {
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
});

// Get meetings by date (harus sebelum /api/meetings/:id)
app.get('/api/meetings/by-date', authenticateToken, async (req, res) => {
  let { date } = req.query;
  console.log('date param:', date, typeof date);
  if (Array.isArray(date)) {
    console.log('date is array, using first element:', date[0]);
    date = date[0];
  }
  if (!date || typeof date !== 'string') {
    console.error('Invalid date param:', date, typeof date);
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
});

// Get meeting by ID
app.get("/api/meetings/:id", authenticateToken, async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      console.error('Invalid meeting id (GET):', req.params.id);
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
});

// Update meeting
app.put("/api/meetings/:id", authenticateToken, async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    if (isNaN(meetingId)) {
      return res.status(400).json({ error: "Invalid meeting id" });
    }
    const { title, description, start_datetime, end_datetime, id_room, participants } = req.body;
    if (!title || !description || !start_datetime || !end_datetime || !id_room || participants === undefined) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Cek role user
    const userResult = await pool.query(
      `SELECT u.id_user, r.role_name FROM users u LEFT JOIN roles r ON u.id_role = r.id_role WHERE u.id_user = $1`,
      [req.user.id]
    );
    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const isSuperAdmin = userResult.rows[0].role_name === 'super admin';

    // Cek meeting milik user atau super admin
    const checkResult = await pool.query(
      isSuperAdmin
        ? "SELECT * FROM meetings WHERE id_meeting = $1"
        : "SELECT * FROM meetings WHERE id_meeting = $1 AND id_user = $2",
      isSuperAdmin ? [meetingId] : [meetingId, req.user.id]
    );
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
           participants = $6
       WHERE id_meeting = $7
       RETURNING *`,
      [title, description, start_datetime, end_datetime, id_room, participants, meetingId]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating meeting:", error);
    res.status(500).json({ error: "Failed to update meeting" });
  }
});

// Delete user
app.delete('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      console.error('Invalid user id (DELETE):', req.params.id);
      return res.status(400).json({ error: 'Invalid user id' });
    }
    
    // Check if user exists
    const userCheckResult = await pool.query('SELECT * FROM users WHERE id_user = $1', [userId]);
    if (userCheckResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete user
    await pool.query('DELETE FROM users WHERE id_user = $1', [userId]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Update user
app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      console.error('Invalid user id (PUT):', req.params.id);
      return res.status(400).json({ error: 'Invalid user id' });
    }
    const { name, email, password, id_department, id_role, status, NIPP, username, phone } = req.body;

    // Check if user exists
    const userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    if (userCheckResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if email is already taken by another user
    if (email) {
      const emailCheckResult = await pool.query(
        'SELECT id_user FROM users WHERE email = $1 AND id_user != $2',
        [email, userId]
      );
      if (emailCheckResult.rows.length > 0) {
        return res.status(400).json({ error: 'Email already taken' });
      }
    }

    // Prepare update data
    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (name) {
      updateFields.push(`name = $${paramCount}`);
      updateValues.push(name);
      paramCount++;
    }
    if (email) {
      updateFields.push(`email = $${paramCount}`);
      updateValues.push(email);
      paramCount++;
    }
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updateFields.push(`password = $${paramCount}`);
      updateValues.push(hashedPassword);
      paramCount++;
    }
    if (id_department) {
      updateFields.push(`id_department = $${paramCount}`);
      updateValues.push(id_department);
      paramCount++;
    }
    if (id_role) {
      updateFields.push(`id_role = $${paramCount}`);
      updateValues.push(id_role);
      paramCount++;
    }
    if (status !== undefined) {
      updateFields.push(`status = $${paramCount}`);
      updateValues.push(status);
      paramCount++;
    }
    if (NIPP) {
      updateFields.push(`NIPP = $${paramCount}`);
      updateValues.push(NIPP);
      paramCount++;
    }
    if (username) {
      updateFields.push(`username = $${paramCount}`);
      updateValues.push(username);
      paramCount++;
    }
    if (phone) {
      updateFields.push(`phone = $${paramCount}`);
      updateValues.push(phone);
      paramCount++;
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    // Add user ID to the end of values array
    updateValues.push(userId);

    // Construct and execute update query
    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id_user = $${paramCount}
      RETURNING id_user, name, email, id_department, id_role, status, NIPP, username, phone
    `;

    const updateResult = await pool.query(updateQuery, updateValues);

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user: updateResult.rows[0]
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ 
      error: 'Failed to update user',
      details: error.message 
    });
  }
});

// Get single user
app.get('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      console.error('Invalid user id (GET):', req.params.id);
      return res.status(400).json({ error: 'Invalid user id' });
    }
    console.log('Fetching user with ID:', userId);

    // First check if user exists
    const userCheckResult = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [userId]);
    if (userCheckResult.rows.length === 0) {
      console.log('User not found with ID:', userId);
      return res.status(404).json({ error: 'User not found' });
    }

    // Then get full user details with joins
    const userResult = await pool.query(
      `SELECT 
        u.id_user,
        u.name,
        u.email,
        u.id_department,
        u.id_role,
        u.status,
        u.last_login,
        u.NIPP,
        u.username,
        u.phone,
        d.name as department_name,
        r.role_name as role_name
       FROM users u 
       LEFT JOIN departments d ON u.id_department = d.id_department 
       LEFT JOIN roles r ON u.id_role = r.id_role 
       WHERE u.id_user = $1`,
      [userId]
    );
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    console.log('User data retrieved:', userResult.rows[0]);
    res.json(userResult.rows[0]);
  } catch (error) {
    console.error('Error in GET /api/users/:id:', error);
    res.status(500).json({ 
      error: 'Failed to fetch user',
      details: error.message 
    });
  }
});

// Add new room endpoint
app.post("/api/rooms", authenticateToken, async (req, res) => {
  try {
    const { name, capacity, location, status, id_facilities } = req.body;
    if (!name || !capacity || !location || !status || !id_facilities) {
      return res.status(400).json({ error: "All fields are required" });
    }
    // id_facilities: string, e.g. "1,2,3"
    await pool.query(
      `INSERT INTO rooms (name, capacity, location, status, id_facilities)
       VALUES ($1, $2, $3, $4, $5)`,
      [name, capacity, location, status, id_facilities]
    );
    res.status(201).json({ message: "Room created successfully" });
  } catch (error) {
    console.error("Error creating room:", error);
    res.status(500).json({ error: "Failed to create room" });
  }
});

// Get room by ID
app.get("/api/rooms/:id", authenticateToken, async (req, res) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      console.error('Invalid room id (GET):', req.params.id);
      return res.status(400).json({ error: "Invalid room id" });
    }
    const result = await pool.query(
      `SELECT r.*, 
             COALESCE(STRING_AGG(f.name, ', '), 'No facilities') as facility_name
       FROM rooms r 
       LEFT JOIN facilities f ON f.id_facilities::TEXT = ANY(
         string_to_array(REPLACE(r.id_facilities, ' ', ''), ',')
       )
       WHERE r.id_room = $1
       GROUP BY r.id_room, r.id_facilities, r.name, r.capacity, r.location, r.status`,
      [roomId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Room not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching room:", error);
    res.status(500).json({ error: "Failed to fetch room" });
  }
});

// Update room endpoint
app.put("/api/rooms/:id", authenticateToken, async (req, res) => {
  try {
    const roomId = parseInt(req.params.id);
    if (isNaN(roomId)) {
      console.error('Invalid room id (PUT):', req.params.id);
      return res.status(400).json({ error: "Invalid room id" });
    }
    const { name, capacity, location, status, id_facilities } = req.body;
    
    if (!name || !capacity || !location || !status || !id_facilities) {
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
       SET name = $1, capacity = $2, location = $3, status = $4, id_facilities = $5
       WHERE id_room = $6
       RETURNING *`,
      [name, capacity, location, status, id_facilities, roomId]
    );

    res.json({ 
      message: "Room updated successfully",
      room: result.rows[0]
    });
  } catch (error) {
    console.error("Error updating room:", error);
    res.status(500).json({ error: "Failed to update room" });
  }
});

// Update meeting status (confirm/cancel)
app.put('/api/meetings/:id/status', authenticateToken, async (req, res) => {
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
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
