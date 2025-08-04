const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../../uploads/images'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

router.post('/login', authController.login);
router.get('/profile', authenticateToken, authController.getProfile);
router.get('/accessible-menus', authenticateToken, authController.getAccessibleMenus);
router.patch('/profile', authenticateToken, upload.single('profilePic'), authController.updateProfile);

module.exports = router; 