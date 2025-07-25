const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');
const roleController = require('../controllers/role.controller');

// Get all roles
router.get('/', authenticateToken, checkPermission('view'), roleController.getAllRoles);

// Get role by id
router.get('/:id', authenticateToken, checkPermission('view'), roleController.getRoleById);

// Add new role
router.post('/', authenticateToken, checkPermission('add'), roleController.createRole);

// Update role
router.put('/:id', authenticateToken, checkPermission('modify'), roleController.updateRole);

// Delete role
router.delete('/:id', authenticateToken, checkPermission('remove'), roleController.deleteRole);

module.exports = router; 