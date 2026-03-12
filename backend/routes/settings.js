const express = require('express');
const router = express.Router();
const {
  getSettings,
  updateSettings,
  getPublicSettings
} = require('../controllers/settingsController');

// Public routes
router.get('/public', getPublicSettings);

// Admin routes (add authentication middleware when available)
router.get('/', getSettings);
router.put('/', updateSettings);

module.exports = router;
