const User = require('../models/User');
const Comic = require('../models/Comic');

// Get user reading history (mock data for now)
exports.getUserHistory = async (req, res) => {
  try {
    // For now, return empty array or mock data
    // In production, this would come from a ReadingHistory model
    res.status(200).json({
      success: true,
      history: []
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user favorites
exports.getUserFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'favorites',
      select: 'title author genre coverImage rating totalChapters status'
    });
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      favorites: user.favorites || []
    });
  } catch (error) {
    console.error('Error getting favorites:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle favorite
exports.toggleFavorite = async (req, res) => {
  try {
    const { comicId } = req.body;
    
    if (!comicId) {
      return res.status(400).json({ success: false, message: 'Comic ID is required' });
    }

    // Verify comic exists
    const comic = await Comic.findById(comicId);
    if (!comic) {
      return res.status(404).json({ success: false, message: 'Comic not found' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if comic is already in favorites
    const favoriteIndex = user.favorites.indexOf(comicId);
    
    if (favoriteIndex > -1) {
      // Remove from favorites
      user.favorites.splice(favoriteIndex, 1);
    } else {
      // Add to favorites
      user.favorites.push(comicId);
    }

    await user.save();

    // Populate favorites before sending response
    const updatedUser = await User.findById(req.user.id).populate({
      path: 'favorites',
      select: 'title author genre coverImage rating totalChapters status'
    });

    res.status(200).json({
      success: true,
      favorites: updatedUser.favorites || []
    });
  } catch (error) {
    console.error('Error toggling favorite:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
