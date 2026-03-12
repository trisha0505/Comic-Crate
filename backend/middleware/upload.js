const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../uploads');
const comicPagesDir = path.join(uploadDir, 'comic-pages');
const coverImagesDir = path.join(uploadDir, 'cover-images');

// Create directories if they don't exist
[uploadDir, comicPagesDir, coverImagesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure storage for comic pages
const comicPagesStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, comicPagesDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: comicId-chapterNumber-pageNumber-timestamp.extension
    const comicId = req.body.comicId || 'unknown';
    const chapterNumber = req.body.chapterNumber || 'unknown';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const filename = `${comicId}-ch${chapterNumber}-${timestamp}-${Math.random().toString(36).substr(2, 9)}${ext}`;
    cb(null, filename);
  }
});

// Configure storage for cover images
const coverImageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, coverImagesDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: comic-title-timestamp.extension
    const title = req.body.title ? req.body.title.replace(/[^a-zA-Z0-9]/g, '-') : 'unknown';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const filename = `${title}-${timestamp}${ext}`;
    cb(null, filename);
  }
});

// File filter to only allow images
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Multer configurations
const uploadComicPages = multer({
  storage: comicPagesStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 50 // Maximum 50 files per upload
  }
});

const uploadCoverImage = multer({
  storage: coverImageStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit for cover images
  }
});

// Middleware functions with debugging
const uploadMultiplePages = (req, res, next) => {
  console.log('=== UPLOAD MIDDLEWARE DEBUG (Pages) ===');
  console.log('Request body:', req.body);
  uploadComicPages.array('pages', 50)(req, res, (err) => {
    if (err) {
      console.error('Upload error (pages):', err);
      return next(err);
    }
    console.log('Files uploaded:', req.files);
    next();
  });
};

const uploadSingleCover = (req, res, next) => {
  console.log('=== UPLOAD MIDDLEWARE DEBUG (Cover) ===');
  console.log('Request body:', req.body);
  uploadCoverImage.single('coverImage')(req, res, (err) => {
    if (err) {
      console.error('Upload error (cover):', err);
      return next(err);
    }
    console.log('File uploaded:', req.file);
    next();
  });
};

// Error handling middleware
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 10MB per page.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 50 pages per chapter.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name. Use "pages" for chapter pages or "coverImage" for cover.'
      });
    }
  }
  
  if (error.message === 'Only image files are allowed!') {
    return res.status(400).json({
      success: false,
      message: 'Only image files are allowed!'
    });
  }
  
  next(error);
};

module.exports = {
  uploadMultiplePages,
  uploadSingleCover,
  handleUploadError,
  comicPagesDir,
  coverImagesDir
};
