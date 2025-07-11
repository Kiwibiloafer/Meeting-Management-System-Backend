const express = require("express");
const cors = require("cors");
const prisma = require("./src/config/prisma");
const app = express();
const port = process.env.PORT || 3001;
const path = require('path');

// Middleware global
app.use(cors());
app.use(express.json());

// Test database connection
prisma.$connect()
  .then(() => {
    console.log("Successfully connected to database");
  })
  .catch((err) => {
    console.error("Error connecting to the database:", err);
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
const landingRoutes = require('./src/api/routes/landing.routes');
const meetingApprovalRoutes = require('./src/api/routes/meetingApproval.routes');
const meetingRoomsRoutes = require('./src/api/routes/meetingRooms.routes');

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
app.use('/api/landing', landingRoutes);
app.use('/api/meeting-approval', meetingApprovalRoutes);
app.use('/api/meeting-rooms', meetingRoomsRoutes);
app.use('/uploads/images', express.static(path.join(__dirname, 'uploads/images')));
app.use('/images', require('./src/api/routes/image.routes'));

app.get('/test', (req, res) => {
  res.json({ message: "Server is running" });
});

// Error handler global (opsional)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
