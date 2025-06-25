const express = require('express');
const router = express.Router();
const locationController = require('../controllers/location.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');

router.get('/', authenticateToken, locationController.getAllLocations);
router.post('/', authenticateToken, locationController.createLocation);
router.put('/:id', authenticateToken, locationController.updateLocation);
router.delete('/:id', authenticateToken, locationController.deleteLocation);

module.exports = router; 