const express = require('express');
const router = express.Router();
const {
  updateProgress,
  getProgress,
  getAllProgress,
  deleteProgress
} = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

// Update or create reading progress
router.post('/update', protect, updateProgress);

// Get all reading progress
router.get('/', protect, getAllProgress);

// Get progress for specific comic
router.get('/:comicId', protect, getProgress);

// Delete progress
router.delete('/:comicId', protect, deleteProgress);

module.exports = router;
