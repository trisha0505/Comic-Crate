const express = require('express');
const router = express.Router();
const {
  getUserHistory,
  getUserFavorites,
  toggleFavorite
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// Get user reading history
router.get('/history', protect, getUserHistory);

// Get user favorites
router.get('/favorites', protect, getUserFavorites);

// Toggle favorite
router.post('/favorites/toggle', protect, toggleFavorite);

module.exports = router;
