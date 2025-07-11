const prisma = require('../../config/prisma');
const path = require('path');
const fs = require('fs');

// POST /api/images/upload
exports.uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded' });
    }
    const insertedIds = [];
    for (const file of req.files) {
      const image = await prisma.image.create({
        data: { path: file.filename },
        select: { id_images: true }
      });
      insertedIds.push(image.id_images);
    }
    res.status(201).json({ message: 'Images uploaded', ids: insertedIds });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({ error: 'Failed to upload images' });
  }
};

// GET /api/images/:id
exports.getImageById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid image id' });
    }
    const image = await prisma.image.findUnique({
      where: { id_images: id }
    });
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }
    const imagePath = path.join(__dirname, '../../../uploads/images', image.path);
    console.log('Mau ambil file:', imagePath);
    if (!fs.existsSync(imagePath)) {
      console.error('File tidak ditemukan:', imagePath);
      return res.status(404).json({ error: 'Image file not found on disk' });
    }
    res.sendFile(imagePath);
  } catch (error) {
    console.error('Error fetching image:', error);
    res.status(500).json({ error: 'Failed to fetch image' });
  }
};

// DELETE /api/images/:id
exports.deleteImageById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid image id' });
    }
    // Get image path from database
    const image = await prisma.image.findUnique({
      where: { id_images: id }
    });
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }
    const imagePath = path.join(__dirname, '../../../uploads/images', image.path);
    // Delete physical file if exists
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
    // Delete data from database
    await prisma.image.delete({
      where: { id_images: id }
    });
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
}; 