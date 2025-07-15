const express = require('express');
const router = express.Router();
const landingController = require('../controllers/landing.controller');

// Public landing page meetings endpoint
router.get('/meetings', landingController.getLandingMeetings);

// Public landing page locations endpoint
router.get('/locations', landingController.getLandingLocations);

module.exports = router; 