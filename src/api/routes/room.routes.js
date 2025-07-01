const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), roomController.getAllRooms);
router.get('/available', authenticateToken, roomController.getAvailableRooms);
router.get('/:id', authenticateToken, roomController.getRoomById);
router.post('/', authenticateToken, roomController.createRoom);
router.put('/:id', authenticateToken, roomController.updateRoom);
router.delete('/:id', authenticateToken, roomController.deleteRoom);

module.exports = router; 