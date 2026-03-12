const express = require('express');
const router = express.Router();
const {
  getUserAchievements,
  unlockAchievement
} = require('../controllers/achievementController');
const { protect } = require('../middleware/auth');

// All achievement routes are protected
router.use(protect);

// Get user achievements
router.get('/', getUserAchievements);

// Unlock achievement
router.post('/unlock', unlockAchievement);

module.exports = router;
