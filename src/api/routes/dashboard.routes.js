const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/upcoming-meetings', authenticateToken, checkPermission('view'), dashboardController.getUpcomingMeetings);
router.get('/today-meetings', authenticateToken, checkPermission('view'), dashboardController.getTodayMeetings);
router.get('/available-rooms', authenticateToken, checkPermission('view'), dashboardController.getAvailableRooms);
router.get('/summary', authenticateToken, checkPermission('view'), dashboardController.getDashboardSummary);
router.get('/summary-by-date', authenticateToken, checkPermission('view'), dashboardController.getDashboardSummaryByDate);
router.get('/meeting-dates', authenticateToken, checkPermission('view'), dashboardController.getMeetingDates);

module.exports = router; 