const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../../middleware/authMiddleware');
const { checkPermission } = require('../../middleware/permissionMiddleware');
const departmentController = require('../controllers/department.controller');

router.get('/', authenticateToken, checkPermission('view'), departmentController.getAllDepartments);
router.get('/:id', authenticateToken, checkPermission('view'), departmentController.getDepartmentById);
router.post('/', authenticateToken, checkPermission('add'), departmentController.createDepartment);
router.put('/:id', authenticateToken, checkPermission('modify'), departmentController.updateDepartment);
router.delete('/:id', authenticateToken, checkPermission('remove'), departmentController.deleteDepartment);

module.exports = router; 