const express = require('express');
const router = express.Router();
const imageController = require('../controllers/image.controller');
const multer = require('multer');
const path = require('path');
const { authenticateToken } = require('../../middleware/authMiddleware');

// Setup multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../../uploads/images'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Upload multiple images
router.post('/upload', authenticateToken, upload.array('images', 10), imageController.uploadImages);
// Get image path by id
router.get('/:id', imageController.getImageById);
// Delete image by id
router.delete('/:id', imageController.deleteImageById);

module.exports = router; 