const express = require('express');
const router = express.Router();
const meetingApprovalController = require('../controllers/meetingApproval.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

// Meeting approval endpoints
router.get('/', authenticateToken, checkPermission('view'), meetingApprovalController.getMeetingsForApproval);
router.put('/:id/status', authenticateToken, checkPermission('modify'), meetingApprovalController.updateMeetingStatus);

module.exports = router; 