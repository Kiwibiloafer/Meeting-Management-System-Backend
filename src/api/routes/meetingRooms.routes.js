const express = require('express');
const router = express.Router();
const meetingRoomsController = require('../controllers/meetingRooms.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

// Get all meeting rooms
router.get('/', authenticateToken, checkPermission('view'), meetingRoomsController.getAllMeetingRooms);

// Book a meeting room
router.post('/', authenticateToken, checkPermission('add'), meetingRoomsController.bookMeetingRoom);

// Get meeting room availability for specific date (must come before :id route)
router.get('/:id/availability', authenticateToken, checkPermission('view'), meetingRoomsController.getMeetingRoomAvailability);

// Get meeting room by ID
router.get('/:id', authenticateToken, checkPermission('view'), meetingRoomsController.getMeetingRoomById);

module.exports = router; 