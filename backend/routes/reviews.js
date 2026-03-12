const express = require('express');
const router = express.Router();
const {
  getComicReviews,
  createOrUpdateReview,
  deleteReview,
  toggleLike,
  getUserReview
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

// Get reviews for a comic
router.get('/:comicId', getComicReviews);

// Get user's review for a comic (protected)
router.get('/:comicId/user', protect, getUserReview);

// Create or update review (protected)
router.post('/', protect, createOrUpdateReview);

// Delete review (protected)
router.delete('/:reviewId', protect, deleteReview);

// Toggle like on review (protected)
router.post('/:reviewId/like', protect, toggleLike);

module.exports = router;
