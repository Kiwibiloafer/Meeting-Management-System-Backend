const express = require('express');
const router = express.Router();
const locationController = require('../controllers/location.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), locationController.getAllLocations);
router.post('/', authenticateToken, checkPermission('add'), locationController.createLocation);
router.put('/:id', authenticateToken, checkPermission('modify'), locationController.updateLocation);
router.delete('/:id', authenticateToken, checkPermission('remove'), locationController.deleteLocation);

module.exports = router; 