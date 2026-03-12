const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getAllSubscriptions,
  getAllPayments,
  getStats,
  fixOrphanedPremiumUsers
} = require('../controllers/adminController');

// Note: Add admin authentication middleware here when implemented
// const { adminProtect } = require('../middleware/adminAuth');

// Get all users
router.get('/users', getAllUsers);

// Get all subscriptions
router.get('/subscriptions', getAllSubscriptions);

// Get all payments
router.get('/payments', getAllPayments);

// Get dashboard stats
router.get('/stats', getStats);

// Fix premium users without subscription records
router.post('/fix-subscriptions', fixOrphanedPremiumUsers);

module.exports = router;
