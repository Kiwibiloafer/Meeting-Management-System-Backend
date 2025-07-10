const express = require('express');
const router = express.Router();
const meetingRoomsController = require('../controllers/meetingRooms.controller');

// Get all meeting rooms
router.get('/', meetingRoomsController.getAllMeetingRooms);

// Get meeting room availability for specific date (must come before :id route)
router.get('/:id/availability', meetingRoomsController.getMeetingRoomAvailability);

// Get meeting room by ID
router.get('/:id', meetingRoomsController.getMeetingRoomById);

module.exports = router; 