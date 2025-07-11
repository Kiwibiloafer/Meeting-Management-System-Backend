const express = require('express');
const router = express.Router();
const unitController = require('../controllers/unit.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), unitController.getAllUnits);
router.get('/:id', authenticateToken, checkPermission('view'), unitController.getUnitById);
router.post('/', authenticateToken, checkPermission('add'), unitController.createUnit);
router.put('/:id', authenticateToken, checkPermission('modify'), unitController.updateUnit);
router.delete('/:id', authenticateToken, checkPermission('remove'), unitController.deleteUnit);

module.exports = router; 