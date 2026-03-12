const Comment = require('../models/Comment');
const Comic = require('../models/Comic');

// Get comments for a chapter
exports.getChapterComments = async (req, res) => {
  try {
    const { comicId, chapterNumber } = req.params;
    
    const comments = await Comment.find({
      comicId,
      chapterNumber: parseInt(chapterNumber),
      parentCommentId: null // Only top-level comments
    })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .lean();

    // Get replies for each comment
    for (let comment of comments) {
      const replies = await Comment.find({ parentCommentId: comment._id })
        .populate('userId', 'name')
        .sort({ createdAt: 1 })
        .lean();
      comment.replies = replies;
    }

    res.status(200).json({
      success: true,
      comments
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a comment
exports.createComment = async (req, res) => {
  try {
    const { comicId, chapterNumber, content, isSpoiler, parentCommentId } = req.body;
    const userId = req.user.id;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    // Verify comic exists
    const comic = await Comic.findById(comicId);
    if (!comic) {
      return res.status(404).json({ success: false, message: 'Comic not found' });
    }

    const comment = await Comment.create({
      userId,
      comicId,
      chapterNumber,
      content: content.trim(),
      isSpoiler: isSpoiler || false,
      parentCommentId: parentCommentId || null
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('userId', 'name')
      .lean();

    res.status(201).json({
      success: true,
      comment: populatedComment
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update a comment
exports.updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    comment.content = content.trim();
    comment.isEdited = true;
    await comment.save();

    const updatedComment = await Comment.findById(commentId)
      .populate('userId', 'name')
      .lean();

    res.status(200).json({
      success: true,
      comment: updatedComment
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a comment
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Delete replies too
    await Comment.deleteMany({ parentCommentId: commentId });
    await Comment.findByIdAndDelete(commentId);

    res.status(200).json({
      success: true,
      message: 'Comment deleted'
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Toggle like on comment
exports.toggleLike = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const likeIndex = comment.likes.indexOf(userId);
    if (likeIndex > -1) {
      comment.likes.splice(likeIndex, 1);
    } else {
      comment.likes.push(userId);
    }

    await comment.save();

    res.status(200).json({
      success: true,
      likes: comment.likes.length,
      liked: likeIndex === -1
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
