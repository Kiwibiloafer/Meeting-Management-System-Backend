const express = require('express');
const router = express.Router();
const facilityController = require('../controllers/facility.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), facilityController.getAllFacilities);
router.post('/', authenticateToken, checkPermission('add'), facilityController.createFacility);
router.put('/:id', authenticateToken, checkPermission('modify'), facilityController.updateFacility);
router.delete('/:id', authenticateToken, checkPermission('remove'), facilityController.deleteFacility);

module.exports = router; 