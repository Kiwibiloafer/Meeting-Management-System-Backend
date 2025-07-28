const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');

router.get('/upcoming-meetings', dashboardController.getUpcomingMeetings);
router.get('/today-meetings', dashboardController.getTodayMeetings);
router.get('/available-rooms', dashboardController.getAvailableRooms);
router.get('/summary', dashboardController.getDashboardSummary);
router.get('/summary-by-date', dashboardController.getDashboardSummaryByDate);
router.get('/meeting-dates', dashboardController.getMeetingDates);

module.exports = router; 