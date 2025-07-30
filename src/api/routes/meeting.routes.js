const express = require('express');
const router = express.Router();
const meetingController = require('../controllers/meeting.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

// Meetings endpoints
router.get('/', authenticateToken, checkPermission('view'), meetingController.getAllMeetings);
router.get('/by-date', authenticateToken, checkPermission('view'), meetingController.getMeetingsByDate);
router.get('/schedule', authenticateToken, checkPermission('view'), meetingController.getMeetingSchedule);
router.get('/available-rooms', authenticateToken, checkPermission('modify'), meetingController.getAvailableRooms);
router.get('/:id', authenticateToken, checkPermission('view'), meetingController.getMeetingById);
router.post('/', authenticateToken, checkPermission('add'), meetingController.createMeeting);
router.post('/check-conflict', authenticateToken, checkPermission('add'), meetingController.checkMeetingConflict);
router.put('/:id', authenticateToken, checkPermission('modify'), meetingController.updateMeeting);
router.put('/:id/cancel', authenticateToken, checkPermission('modify'), meetingController.cancelMeeting);
router.delete('/:id', authenticateToken, checkPermission('remove'), meetingController.deleteMeeting);

module.exports = router; 