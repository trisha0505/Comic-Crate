const express = require('express');
const router = express.Router();
const {
  getAllComics,
  getComic,
  getChapter,
  createComic,
  createChapter
} = require('../controllers/comicController');
const { protect } = require('../middleware/auth');
const { 
  uploadMultiplePages, 
  uploadSingleCover, 
  handleUploadError 
} = require('../middleware/upload');

router.get('/', getAllComics);
router.get('/:id', getComic);
router.get('/:comicId/chapter/:chapterNumber', protect, getChapter);
router.post('/', uploadSingleCover, handleUploadError, createComic); // Add admin middleware in production
router.post('/chapter', uploadMultiplePages, handleUploadError, createChapter); // Add admin middleware in production

module.exports = router;