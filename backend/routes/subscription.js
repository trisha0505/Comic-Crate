const express = require('express');
const router = express.Router();
const {
  processSubscription,
  getSubscriptionStatus,
  cancelSubscription
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/auth');

// Process subscription payment
router.post('/process', protect, processSubscription);

// Get user subscription status
router.get('/status', protect, getSubscriptionStatus);

// Cancel subscription
router.delete('/cancel', protect, cancelSubscription);

module.exports = router;