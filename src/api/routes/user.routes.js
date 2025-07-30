const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');

router.get('/', authenticateToken, checkPermission('view'), userController.getAllUsers);
router.get('/available-roles', authenticateToken, checkPermission('modify'), userController.getAvailableRoles);
router.get('/available-units', authenticateToken, checkPermission('modify'), userController.getAvailableUnits);
router.get('/:id', authenticateToken, checkPermission('view'), userController.getUserById);
router.post('/', authenticateToken, checkPermission('add'), userController.createUser);
router.put('/:id', authenticateToken, checkPermission('modify'), userController.updateUser);
router.delete('/:id', authenticateToken, checkPermission('remove'), userController.deleteUser);

module.exports = router; 