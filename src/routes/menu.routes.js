const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/permissionMiddleware');
const {
  getUserMenu,
  getAllMenus,
  getUserPermissions,
  updateUserPermissions,
} = require('../controllers/menu.controller');

// Get menu items for logged in user's sidebar
router.get('/sidebar', authenticateToken, getUserMenu);

// Get all menu items (for admin)
router.get('/', authenticateToken, getAllMenus);

// Get user permissions
router.get('/permissions/:id_role', authenticateToken, getUserPermissions);

// Update user permissions
router.put('/permissions/:id_role', authenticateToken, updateUserPermissions);

module.exports = router; 