const Review = require('../models/Review');
const Comic = require('../models/Comic');

// Get reviews for a comic
exports.getComicReviews = async (req, res) => {
  try {
    const { comicId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ comicId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Review.countDocuments({ comicId });

    // Calculate average rating
    const avgResult = await Review.aggregate([
      { $match: { comicId: require('mongoose').Types.ObjectId(comicId) } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    const stats = avgResult[0] || { avgRating: 0, count: 0 };

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      stats: {
        averageRating: stats.avgRating.toFixed(1),
        totalReviews: stats.count
      }
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create or update review
exports.createOrUpdateReview = async (req, res) => {
  try {
    const { comicId, rating, title, content } = req.body;
    const userId = req.user.id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Review content is required' });
    }

    // Verify comic exists
    const comic = await Comic.findById(comicId);
    if (!comic) {
      return res.status(404).json({ success: false, message: 'Comic not found' });
    }

    const existingReview = await Review.findOne({ userId, comicId });

    let review;
    if (existingReview) {
      existingReview.rating = rating;
      existingReview.title = title;
      existingReview.content = content.trim();
      existingReview.isEdited = true;
      await existingReview.save();
      review = existingReview;
    } else {
      review = await Review.create({
        userId,
        comicId,
        rating,
        title,
        content: content.trim()
      });
    }

    const populatedReview = await Review.findById(review._id)
      .populate('userId', 'name')
      .lean();

    res.status(existingReview ? 200 : 201).json({
      success: true,
      review: populatedReview
    });
  } catch (error) {
    console.error('Error creating/updating review:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Review.findByIdAndDelete(reviewId);

    res.status(200).json({
      success: true,
      message: 'Review deleted'
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle like on review
exports.toggleLike = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const likeIndex = review.likes.indexOf(userId);
    if (likeIndex > -1) {
      review.likes.splice(likeIndex, 1);
    } else {
      review.likes.push(userId);
    }

    await review.save();

    res.status(200).json({
      success: true,
      likes: review.likes.length,
      liked: likeIndex === -1
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user's review for a comic
exports.getUserReview = async (req, res) => {
  try {
    const { comicId } = req.params;
    const userId = req.user.id;

    const review = await Review.findOne({ userId, comicId })
      .populate('userId', 'name')
      .lean();

    res.status(200).json({
      success: true,
      review
    });
  } catch (error) {
    console.error('Error fetching user review:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
