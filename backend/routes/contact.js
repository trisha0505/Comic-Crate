const express = require('express');
const router = express.Router();
const {
  submitContact,
  getMyContacts,
  getAllContacts,
  updateContact,
  deleteContact,
  getContactStats
} = require('../controllers/contactController');
const { protect, optionalProtect } = require('../middleware/auth');
const { adminProtect } = require('../middleware/admin');

// Public route - anyone can submit contact form
router.post('/submit', optionalProtect, submitContact);

// Protected routes - user must be logged in
router.get('/my-tickets', protect, getMyContacts);

// Admin routes
router.get('/admin/all', adminProtect, getAllContacts);
router.get('/admin/stats', adminProtect, getContactStats);
router.put('/admin/:id', adminProtect, updateContact);
router.delete('/admin/:id', adminProtect, deleteContact);

module.exports = router;
