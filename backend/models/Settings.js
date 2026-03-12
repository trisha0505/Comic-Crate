const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // Subscription & Pricing
  monthlyPrice: {
    type: Number,
    default: 160
  },
  rentPricePerDay: {
    type: Number,
    default: 9
  },
  enableMonthlyPlan: {
    type: Boolean,
    default: true
  },
  enableRentPlan: {
    type: Boolean,
    default: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  
  // Maintenance Mode
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  maintenanceMessage: {
    type: String,
    default: 'We are currently performing maintenance. Please check back soon!'
  },
  
  // Site Settings
  siteName: {
    type: String,
    default: 'Comic Crate'
  },
  siteTagline: {
    type: String,
    default: 'Your Premium Comics Platform'
  },
  contactEmail: {
    type: String,
    default: 'contact@comiccrate.com'
  },
  
  // There should only be one settings document
  singleton: {
    type: Boolean,
    default: true,
    unique: true
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
settingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Settings', settingsSchema);
