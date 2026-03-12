const mongoose = require('mongoose');

const comicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a description']
  },
  author: {
    type: String,
    required: [true, 'Please provide an author name']
  },
  coverImage: {
    type: String,
    required: [true, 'Please provide a cover image URL']
  },
  genre: {
    type: String,
    required: [true, 'Please provide a genre'],
    enum: ['Action', 'Fantasy', 'Sci-Fi', 'Mystery', 'Romance', 'Horror', 'Comedy', 'Drama']
  },
  totalChapters: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Ongoing', 'Completed', 'Hiatus'],
    default: 'Ongoing'
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  views: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Comic', comicSchema);