const express = require('express');
const router = express.Router();
const meetingController = require('../controllers/meeting.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

// Meetings endpoints
router.get('/', authenticateToken, checkPermission('view'), meetingController.getAllMeetings);
router.get('/by-date', authenticateToken, meetingController.getMeetingsByDate);
router.get('/schedule', authenticateToken, meetingController.getMeetingSchedule);
router.get('/:id', authenticateToken, meetingController.getMeetingById);
router.post('/', authenticateToken, meetingController.createMeeting);
router.put('/:id', authenticateToken, meetingController.updateMeeting);
router.put('/:id/status', authenticateToken, meetingController.updateMeetingStatus);
router.put('/:id/cancel', authenticateToken, meetingController.cancelMeeting);
router.delete('/:id', authenticateToken, meetingController.deleteMeeting);

module.exports = router; 