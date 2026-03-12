const mongoose = require('mongoose');

const readingProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  comicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comic',
    required: true
  },
  chapterNumber: {
    type: Number,
    required: true
  },
  pageNumber: {
    type: Number,
    default: 0
  },
  totalPages: {
    type: Number,
    default: 0
  },
  lastReadAt: {
    type: Date,
    default: Date.now
  },
  progressPercentage: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Create compound index to ensure one progress per user per comic
readingProgressSchema.index({ userId: 1, comicId: 1 }, { unique: true });

module.exports = mongoose.model('ReadingProgress', readingProgressSchema);
