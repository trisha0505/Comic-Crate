const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  subscriptionEndDate: {
    type: Date,
    default: null
  },
  subscriptionType: {
    type: String,
    enum: ['free', 'monthly', 'rent'],
    default: 'free'
  },
  rentEndDate: {
    type: Date,
    default: null
  },
  rentDays: {
    type: Number,
    default: 0
  },
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comic'
  }],
  lastActive: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Check if user has premium access
userSchema.methods.hasPremiumAccess = function() {
  if (this.subscriptionType === 'monthly') {
    return this.isPremium && this.subscriptionEndDate && this.subscriptionEndDate > new Date();
  }
  
  if (this.subscriptionType === 'rent') {
    return this.rentEndDate && this.rentEndDate > new Date();
  }
  
  return false;
};

module.exports = mongoose.model('User', userSchema);