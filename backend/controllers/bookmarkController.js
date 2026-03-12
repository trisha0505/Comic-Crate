const Bookmark = require('../models/Bookmark');
const Comic = require('../models/Comic');

// Get all bookmarks for user
exports.getUserBookmarks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { comicId } = req.query;

    const query = { userId };
    if (comicId) {
      query.comicId = comicId;
    }

    const bookmarks = await Bookmark.find(query)
      .populate('comicId', 'title coverImage')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      bookmarks
    });
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create bookmark
exports.createBookmark = async (req, res) => {
  try {
    const { comicId, chapterNumber, pageNumber, note, color } = req.body;
    const userId = req.user.id;

    if (!comicId || chapterNumber === undefined || pageNumber === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Comic ID, chapter number, and page number are required'
      });
    }

    // Verify comic exists
    const comic = await Comic.findById(comicId);
    if (!comic) {
      return res.status(404).json({ success: false, message: 'Comic not found' });
    }

    const bookmark = await Bookmark.create({
      userId,
      comicId,
      chapterNumber,
      pageNumber,
      note: note || '',
      color: color || '#3B82F6'
    });

    const populatedBookmark = await Bookmark.findById(bookmark._id)
      .populate('comicId', 'title coverImage')
      .lean();

    res.status(201).json({
      success: true,
      bookmark: populatedBookmark
    });
  } catch (error) {
    console.error('Error creating bookmark:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update bookmark
exports.updateBookmark = async (req, res) => {
  try {
    const { bookmarkId } = req.params;
    const { note, color } = req.body;
    const userId = req.user.id;

    const bookmark = await Bookmark.findById(bookmarkId);
    if (!bookmark) {
      return res.status(404).json({ success: false, message: 'Bookmark not found' });
    }

    if (bookmark.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (note !== undefined) bookmark.note = note;
    if (color !== undefined) bookmark.color = color;

    await bookmark.save();

    const updatedBookmark = await Bookmark.findById(bookmarkId)
      .populate('comicId', 'title coverImage')
      .lean();

    res.status(200).json({
      success: true,
      bookmark: updatedBookmark
    });
  } catch (error) {
    console.error('Error updating bookmark:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete bookmark
exports.deleteBookmark = async (req, res) => {
  try {
    const { bookmarkId } = req.params;
    const userId = req.user.id;

    const bookmark = await Bookmark.findById(bookmarkId);
    if (!bookmark) {
      return res.status(404).json({ success: false, message: 'Bookmark not found' });
    }

    if (bookmark.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Bookmark.findByIdAndDelete(bookmarkId);

    res.status(200).json({
      success: true,
      message: 'Bookmark deleted'
    });
  } catch (error) {
    console.error('Error deleting bookmark:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
