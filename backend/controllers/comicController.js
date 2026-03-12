const Comic = require('../models/Comic');
const Chapter = require('../models/Chapter');
const Subscription = require('../models/Subscription');

// Get All Comics
exports.getAllComics = async (req, res) => {
  try {
    const comics = await Comic.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: comics.length,
      comics
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Comic
exports.getComic = async (req, res) => {
  try {
    const comic = await Comic.findById(req.params.id);
    
    if (!comic) {
      return res.status(404).json({ success: false, message: 'Comic not found' });
    }

    // Increment views
    comic.views += 1;
    await comic.save();

    // Get all chapters for this comic
    const chapters = await Chapter.find({ comicId: comic._id }).sort({ chapterNumber: 1 });

    res.status(200).json({
      success: true,
      comic,
      chapters
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Chapter
exports.getChapter = async (req, res) => {
  try {
    const chapter = await Chapter.findOne({
      comicId: req.params.comicId,
      chapterNumber: req.params.chapterNumber
    }).populate('comicId');

    if (!chapter) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    // Check if user can access this chapter
    // First 2 chapters are free, chapter 3+ requires premium access
    const chapterNum = parseInt(req.params.chapterNumber);
    const requiresPremium = chapterNum > 2;

    if (requiresPremium) {
      // Check if user has premium access using the hasPremiumAccess method
      const hasAccess = req.user.hasPremiumAccess ? req.user.hasPremiumAccess() : req.user.isPremium;
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Premium subscription required to read this chapter. Please subscribe to continue.',
          requiresPremium: true,
          chapterNumber: chapterNum
        });
      }
    }

    res.status(200).json({
      success: true,
      chapter
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create Comic (Admin only - simplified for demo)
exports.createComic = async (req, res) => {
  try {
    console.log('=== COMIC UPLOAD DEBUG ===');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    const { title, author, description, genre, status } = req.body;
    
    // Handle cover image upload
    let coverImageUrl = '';
    if (req.file) {
      coverImageUrl = `/uploads/cover-images/${req.file.filename}`;
      console.log('Cover image URL:', coverImageUrl);
    } else {
      console.log('ERROR: No cover image file uploaded');
      return res.status(400).json({
        success: false,
        message: 'Please upload a cover image'
      });
    }

    const comicData = {
      title,
      author,
      description,
      genre,
      status,
      coverImage: coverImageUrl
    };
    
    console.log('Comic data to save:', comicData);
    
    const comic = await Comic.create(comicData);
    console.log('Comic saved successfully:', comic);

    res.status(201).json({
      success: true,
      comic,
      message: 'Comic created successfully'
    });
  } catch (error) {
    console.error('ERROR creating comic:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create Chapter (Admin only - simplified for demo)
exports.createChapter = async (req, res) => {
  try {
    const { comicId, chapterNumber, title, isFree } = req.body;

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one page image'
      });
    }

    // Create pages array from uploaded files
    const pages = req.files.map((file, index) => ({
      imageUrl: `/uploads/comic-pages/${file.filename}`,
      pageNumber: index + 1
    }));

    const chapter = await Chapter.create({
      comicId,
      chapterNumber,
      title,
      pages,
      isFree: isFree === 'true' || isFree === true
    });

    // Update comic's total chapters
    await Comic.findByIdAndUpdate(comicId, { $inc: { totalChapters: 1 } });

    res.status(201).json({
      success: true,
      chapter,
      message: `Chapter uploaded successfully with ${pages.length} pages`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};