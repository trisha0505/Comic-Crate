const express = require('express');
const router = express.Router();
const {
  getChapterComments,
  createComment,
  updateComment,
  deleteComment,
  toggleLike
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// Get comments for a chapter
router.get('/:comicId/chapter/:chapterNumber', getChapterComments);

// Create comment (protected)
router.post('/', protect, createComment);

// Update comment (protected)
router.put('/:commentId', protect, updateComment);

// Delete comment (protected)
router.delete('/:commentId', protect, deleteComment);

// Toggle like on comment (protected)
router.post('/:commentId/like', protect, toggleLike);

module.exports = router;
