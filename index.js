const express = require("express");
const cors = require("cors");
const constants = require("./src/config/constants");
const app = express();
const port = constants.PORT;
const path = require('path');

// Middleware global
app.use(cors());
app.use(express.json());

// Test database connection (opsional, bisa dipindah ke config)
const { Pool } = require('pg');
const pool = new Pool(constants.DB_CONFIG);
pool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to the database:", err);
    return;
  }
  console.log("Successfully connected to database");
  release();
});

// Import router modular
const meetingRoutes = require('./src/api/routes/meeting.routes');
const roomRoutes = require('./src/api/routes/room.routes');
const userRoutes = require('./src/api/routes/user.routes');
const facilityRoutes = require('./src/api/routes/facility.routes');
const locationRoutes = require('./src/api/routes/location.routes');
const authRoutes = require('./src/api/routes/auth.routes');
const dashboardRoutes = require('./src/api/routes/dashboard.routes');
const imageRoutes = require('./src/api/routes/image.routes');
const roleRoutes = require('./src/api/routes/role.routes');
const departmentRoutes = require('./src/api/routes/department.routes');
const menuRoutes = require('./src/routes/menu.routes');

// Mount router
app.use('/api/meetings', meetingRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/users', userRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/menu', menuRoutes);
app.use('/uploads/images', express.static(path.join(__dirname, 'uploads/images')));

app.get('/test', (req, res) => {
  res.json({ message: "Server is running" });
});

// Error handler global (opsional)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
