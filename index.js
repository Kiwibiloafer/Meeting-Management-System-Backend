const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("./config/config");
const pool = require("./config/db");
const app = express();
const port = config.port;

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

const JWT_SECRET = config.jwt.secret;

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
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (name, email, password, id_role) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, email, hashedPassword, 3] // 3 is the default role ID for regular users
    );
    const token = jwt.sign({ id: result.rows[0].id }, JWT_SECRET);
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
    const token = jwt.sign({ id: user.id }, JWT_SECRET);
    res.json({ token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Error logging in" });
  }
});

app.get("/api/meetings", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, r.name as room_name, u.email as organizer_email 
       FROM meetings m 
       JOIN rooms r ON m.id_room = r.id 
       JOIN users u ON m.id_user_organizer = u.id 
       WHERE m.id_user_organizer = $1
       ORDER BY m.start_datetime DESC`,
      [req.user.id]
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
    const { title, description, start_datetime, end_datetime, id_room } = req.body;
    const result = await pool.query(
      "INSERT INTO meetings (title, description, start_datetime, end_datetime, id_room, id_user_organizer) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [title, description, start_datetime, end_datetime, id_room, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error creating meeting:", error);
    res.status(500).json({ error: "Error creating meeting" });
  }
});

app.get("/api/rooms", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM rooms");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching rooms:", error);
    res.status(500).json({ error: "Error fetching rooms" });
  }
});

// Dashboard endpoints
app.get("/api/dashboard/upcoming-meetings", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.*, r.name as room_name, u.email as organizer_email 
       FROM meetings m 
       JOIN rooms r ON m.id_room = r.id 
       JOIN users u ON m.id_user_organizer = u.id 
       WHERE m.start_datetime > NOW() 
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
       JOIN rooms r ON m.id_room = r.id 
       JOIN users u ON m.id_user_organizer = u.id 
       WHERE DATE(m.start_datetime) = CURRENT_DATE 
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
      `SELECT r.* 
       FROM rooms r 
       WHERE r.status = 'Available' 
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
      "SELECT * FROM meetings WHERE id = $1 AND id_user_organizer = $2",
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

      // Delete meeting attendees
      const attendeesResult = await client.query(
        "DELETE FROM meeting_attendees WHERE id_meeting = $1 RETURNING *",
        [meetingId]
      );
      console.log('Deleted meeting attendees:', attendeesResult.rows.length);

      // Finally delete the meeting
      const deleteResult = await client.query(
        "DELETE FROM meetings WHERE id = $1 AND id_user_organizer = $2 RETURNING *",
        [meetingId, userId]
      );

      await client.query('COMMIT');

      console.log('Delete result:', {
        success: deleteResult.rows.length > 0,
        deletedMeeting: deleteResult.rows[0],
        deletedAttendees: attendeesResult.rows.length
      });

      if (deleteResult.rows.length === 0) {
        return res.status(500).json({ 
          error: "Failed to delete meeting",
          details: "Meeting was found but could not be deleted"
        });
      }

      res.json({ 
        message: "Meeting and all related data deleted successfully",
        deletedMeeting: deleteResult.rows[0],
        deletedAttendees: attendeesResult.rows.length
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
      `SELECT r.* 
       FROM rooms r 
       WHERE r.id NOT IN (
         SELECT DISTINCT m.id_room 
         FROM meetings m 
         WHERE (
           (m.start_datetime <= $1 AND m.end_datetime > $1) OR
           (m.start_datetime < $2 AND m.end_datetime >= $2) OR
           (m.start_datetime >= $1 AND m.end_datetime <= $2)
         )
       )
       AND r.status = 'Available'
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
    const result = await pool.query(
      "SELECT id, name, email FROM users WHERE id != $1",
      [req.user.id] // Exclude current user
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Add attendees to a meeting
app.post("/api/meetings/:id/attendees", authenticateToken, async (req, res) => {
  try {
    const meetingId = parseInt(req.params.id);
    const { attendees } = req.body;

    // Check if meeting exists and belongs to the user
    const meetingResult = await pool.query(
      "SELECT * FROM meetings WHERE id = $1 AND id_user_organizer = $2",
      [meetingId, req.user.id]
    );

    if (meetingResult.rows.length === 0) {
      return res.status(404).json({ 
        error: "Meeting not found or you don't have permission to modify it" 
      });
    }

    // Start a transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Delete existing attendees
      await client.query(
        "DELETE FROM meeting_attendees WHERE id_meeting = $1",
        [meetingId]
      );

      // Add new attendees
      for (const userId of attendees) {
        await client.query(
          "INSERT INTO meeting_attendees (id_meeting, id_user) VALUES ($1, $2)",
          [meetingId, userId]
        );
      }

      await client.query('COMMIT');

      res.json({ 
        message: "Attendees added successfully",
        meetingId,
        attendeeCount: attendees.length
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error adding attendees:", error);
    res.status(500).json({ error: "Failed to add attendees" });
  }
});

// Test endpoint
app.get("/test", (req, res) => {
  res.json({ message: "Server is running" });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
