const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  comicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comic',
    required: true
  },
  chapterNumber: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a chapter title']
  },
  pages: [{
    imageUrl: {
      type: String,
      required: true
    },
    pageNumber: {
      type: Number,
      required: true
    }
  }],
  isFree: {
    type: Boolean,
    default: false
  },
  releaseDate: {
    type: Date,
    default: Date.now
  }
});

// Ensure unique chapter numbers per comic
chapterSchema.index({ comicId: 1, chapterNumber: 1 }, { unique: true });

module.exports = mongoose.model('Chapter', chapterSchema);