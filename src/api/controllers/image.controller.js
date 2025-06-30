const { Pool } = require('pg');
const constants = require('../../config/constants');
const pool = new Pool(constants.DB_CONFIG);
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
      const result = await pool.query(
        'INSERT INTO images (path) VALUES ($1) RETURNING id_images',
        [file.filename]
      );
      insertedIds.push(result.rows[0].id_images);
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
    const result = await pool.query('SELECT * FROM images WHERE id_images = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }
    const image = result.rows[0];
    const imagePath = path.join(__dirname, '../../../uploads/images', image.path);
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
    // Ambil path file dari db
    const result = await pool.query('SELECT * FROM images WHERE id_images = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }
    const image = result.rows[0];
    const imagePath = path.join(__dirname, '../../../uploads/images', image.path);
    // Hapus file fisik jika ada
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
    // Hapus data dari db
    await pool.query('DELETE FROM images WHERE id_images = $1', [id]);
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
}; 