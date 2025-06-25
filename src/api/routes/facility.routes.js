const express = require('express');
const router = express.Router();
const facilityController = require('../controllers/facility.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');

router.get('/', authenticateToken, facilityController.getAllFacilities);
router.post('/', authenticateToken, facilityController.createFacility);
router.put('/:id', authenticateToken, facilityController.updateFacility);
router.delete('/:id', authenticateToken, facilityController.deleteFacility);

module.exports = router; 