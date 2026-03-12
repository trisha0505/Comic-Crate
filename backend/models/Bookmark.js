const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema({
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
    required: true
  },
  note: {
    type: String,
    maxlength: 500
  },
  color: {
    type: String,
    default: '#3B82F6'
  }
}, {
  timestamps: true
});

// Index for faster queries
bookmarkSchema.index({ userId: 1, comicId: 1 });

module.exports = mongoose.model('Bookmark', bookmarkSchema);
