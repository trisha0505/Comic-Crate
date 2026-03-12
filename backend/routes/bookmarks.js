const express = require('express');
const router = express.Router();
const {
  getUserBookmarks,
  createBookmark,
  updateBookmark,
  deleteBookmark
} = require('../controllers/bookmarkController');
const { protect } = require('../middleware/auth');

// All bookmark routes are protected
router.use(protect);

// Get user bookmarks
router.get('/', getUserBookmarks);

// Create bookmark
router.post('/', createBookmark);

// Update bookmark
router.put('/:bookmarkId', updateBookmark);

// Delete bookmark
router.delete('/:bookmarkId', deleteBookmark);

module.exports = router;
