const ReadingProgress = require('../models/ReadingProgress');
const Comic = require('../models/Comic');
const { checkAchievements } = require('./achievementController');

// Update or create reading progress
exports.updateProgress = async (req, res) => {
  try {
    const { comicId, chapterNumber, pageNumber, totalPages } = req.body;
    const userId = req.user.id;

    if (!comicId || chapterNumber === undefined) {
      return res.status(400).json({ 
        success: false, 
        message: 'Comic ID and chapter number are required' 
      });
    }

    // Verify comic exists
    const comic = await Comic.findById(comicId);
    if (!comic) {
      return res.status(404).json({ success: false, message: 'Comic not found' });
    }

    // Calculate progress percentage
    const progressPercentage = totalPages > 0 ? Math.round((pageNumber / totalPages) * 100) : 0;

    // Update or create progress
    const progress = await ReadingProgress.findOneAndUpdate(
      { userId, comicId },
      {
        chapterNumber,
        pageNumber: pageNumber || 0,
        totalPages: totalPages || 0,
        progressPercentage,
        lastReadAt: new Date()
      },
      { upsert: true, new: true }
    ).populate({
      path: 'comicId',
      select: 'title author coverImage genre totalChapters'
    });

    // Check for achievements
    checkAchievements(userId).catch(err => console.error('Achievement check error:', err));

    res.status(200).json({
      success: true,
      progress
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get reading progress for a specific comic
exports.getProgress = async (req, res) => {
  try {
    const { comicId } = req.params;
    const userId = req.user.id;

    const progress = await ReadingProgress.findOne({ userId, comicId })
      .populate({
        path: 'comicId',
        select: 'title author coverImage genre totalChapters'
      });

    if (!progress) {
      return res.status(200).json({
        success: true,
        progress: null
      });
    }

    res.status(200).json({
      success: true,
      progress
    });
  } catch (error) {
    console.error('Error getting progress:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all reading progress (continue reading list)
exports.getAllProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;

    const progressList = await ReadingProgress.find({ userId })
      .sort({ lastReadAt: -1 })
      .limit(limit)
      .populate({
        path: 'comicId',
        select: 'title author coverImage genre totalChapters status rating'
      });

    // Filter out any progress where comic was deleted
    const validProgress = progressList.filter(p => p.comicId);

    res.status(200).json({
      success: true,
      progress: validProgress
    });
  } catch (error) {
    console.error('Error getting all progress:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete reading progress
exports.deleteProgress = async (req, res) => {
  try {
    const { comicId } = req.params;
    const userId = req.user.id;

    await ReadingProgress.findOneAndDelete({ userId, comicId });

    res.status(200).json({
      success: true,
      message: 'Progress deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting progress:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
