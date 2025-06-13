const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');

router.get('/upcoming-meetings', dashboardController.getUpcomingMeetings);
router.get('/today-meetings', dashboardController.getTodayMeetings);
router.get('/available-rooms', dashboardController.getAvailableRooms);

module.exports = router; 