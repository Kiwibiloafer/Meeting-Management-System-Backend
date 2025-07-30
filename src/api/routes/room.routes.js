const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), roomController.getAllRooms);
router.get('/available', authenticateToken, checkPermission('view'), roomController.getAvailableRooms);
router.get('/available-facilities', authenticateToken, checkPermission('modify'), roomController.getAvailableFacilities);
router.get('/available-locations', authenticateToken, checkPermission('modify'), roomController.getAvailableLocations);
router.get('/:id', authenticateToken, checkPermission('view'), roomController.getRoomById);
router.post('/', authenticateToken, checkPermission('add'), roomController.createRoom);
router.put('/:id', authenticateToken, checkPermission('modify'), roomController.updateRoom);
router.delete('/:id', authenticateToken, checkPermission('remove'), roomController.deleteRoom);

module.exports = router; 