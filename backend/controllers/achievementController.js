const Achievement = require('../models/Achievement');
const ReadingProgress = require('../models/ReadingProgress');

// Achievement definitions
const ACHIEVEMENTS = {
  first_read: {
    title: 'First Steps',
    description: 'Read your first chapter',
    icon: '📖',
    rarity: 'common'
  },
  chapters_10: {
    title: 'Getting Started',
    description: 'Read 10 chapters',
    icon: '📚',
    rarity: 'common'
  },
  chapters_50: {
    title: 'Bookworm',
    description: 'Read 50 chapters',
    icon: '🐛',
    rarity: 'rare'
  },
  chapters_100: {
    title: 'Chapter Master',
    description: 'Read 100 chapters',
    icon: '🏆',
    rarity: 'epic'
  },
  chapters_500: {
    title: 'Legend',
    description: 'Read 500 chapters',
    icon: '👑',
    rarity: 'legendary'
  },
  early_reader: {
    title: 'Early Bird',
    description: 'Read a chapter within 24h of release',
    icon: '🌅',
    rarity: 'rare'
  },
  binge_reader: {
    title: 'Binge Master',
    description: 'Read 10 chapters in one day',
    icon: '⚡',
    rarity: 'epic'
  },
  streak_7: {
    title: '7 Day Streak',
    description: 'Read for 7 consecutive days',
    icon: '🔥',
    rarity: 'rare'
  },
  streak_30: {
    title: '30 Day Streak',
    description: 'Read for 30 consecutive days',
    icon: '🌟',
    rarity: 'epic'
  },
  streak_100: {
    title: '100 Day Streak',
    description: 'Read for 100 consecutive days',
    icon: '💎',
    rarity: 'legendary'
  },
  reviewer: {
    title: 'Critic',
    description: 'Write your first review',
    icon: '✍️',
    rarity: 'common'
  },
  commenter: {
    title: 'Conversationalist',
    description: 'Post your first comment',
    icon: '💬',
    rarity: 'common'
  },
  completionist: {
    title: 'Completionist',
    description: 'Finish reading a complete comic series',
    icon: '✅',
    rarity: 'epic'
  },
  explorer: {
    title: 'Explorer',
    description: 'Read comics from 5 different genres',
    icon: '🗺️',
    rarity: 'rare'
  },
  premium_member: {
    title: 'Premium Supporter',
    description: 'Become a premium member',
    icon: '⭐',
    rarity: 'rare'
  }
};

// Get user achievements
exports.getUserAchievements = async (req, res) => {
  try {
    const userId = req.user.id;

    const achievements = await Achievement.find({ userId })
      .sort({ unlockedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      achievements,
      total: achievements.length
    });
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Check and unlock achievements
exports.checkAchievements = async (userId) => {
  try {
    // Count total chapters read
    const progressCount = await ReadingProgress.countDocuments({ userId });

    // Check chapter milestones
    if (progressCount >= 1) await unlockAchievement(userId, 'first_read');
    if (progressCount >= 10) await unlockAchievement(userId, 'chapters_10');
    if (progressCount >= 50) await unlockAchievement(userId, 'chapters_50');
    if (progressCount >= 100) await unlockAchievement(userId, 'chapters_100');
    if (progressCount >= 500) await unlockAchievement(userId, 'chapters_500');

  } catch (error) {
    console.error('Error checking achievements:', error);
  }
};

// Unlock a specific achievement
const unlockAchievement = async (userId, type) => {
  try {
    const exists = await Achievement.findOne({ userId, type });
    if (exists) return null;

    const achievementData = ACHIEVEMENTS[type];
    if (!achievementData) return null;

    const achievement = await Achievement.create({
      userId,
      type,
      ...achievementData
    });

    return achievement;
  } catch (error) {
    if (error.code === 11000) {
      // Duplicate key - achievement already exists
      return null;
    }
    throw error;
  }
};

// Manual achievement unlock (for comments, reviews, etc.)
exports.unlockAchievement = async (req, res) => {
  try {
    const { type } = req.body;
    const userId = req.user.id;

    if (!ACHIEVEMENTS[type]) {
      return res.status(400).json({ success: false, message: 'Invalid achievement type' });
    }

    const achievement = await unlockAchievement(userId, type);

    if (!achievement) {
      return res.status(200).json({
        success: true,
        message: 'Achievement already unlocked',
        newlyUnlocked: false
      });
    }

    res.status(201).json({
      success: true,
      achievement,
      newlyUnlocked: true
    });
  } catch (error) {
    console.error('Error unlocking achievement:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports.checkAchievements = exports.checkAchievements;
