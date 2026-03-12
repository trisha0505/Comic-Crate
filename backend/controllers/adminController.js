const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Comic = require('../models/Comic');
const Chapter = require('../models/Chapter');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('favorites', 'title')
      .sort({ createdAt: -1 });

    // Add subscription status and favorites count
    const usersWithDetails = users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      isPremium: user.isPremium,
      subscriptionStatus: user.hasPremiumAccess() ? 'active' : 'inactive',
      subscriptionType: user.subscriptionType,
      subscriptionEndDate: user.subscriptionEndDate,
      createdAt: user.createdAt,
      lastActive: user.lastActive || user.createdAt,
      favorites: user.favorites || []
    }));

    res.status(200).json({
      success: true,
      users: usersWithDetails
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// @desc    Get all subscriptions
// @route   GET /api/admin/subscriptions
// @access  Admin
exports.getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const subsWithDetails = subscriptions.map(sub => ({
      _id: sub._id,
      user: sub.userId,
      userName: sub.userId?.name || 'Unknown',
      plan: sub.plan,
      planType: sub.plan,
      amount: sub.price,
      status: sub.isActive ? 'active' : 'inactive',
      isActive: sub.isActive,
      startDate: sub.startDate,
      endDate: sub.endDate,
      expiresAt: sub.endDate,
      paymentMethod: sub.paymentMethod,
      transactionId: sub.transactionId,
      createdAt: sub.createdAt
    }));

    res.status(200).json({
      success: true,
      subscriptions: subsWithDetails
    });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subscriptions',
      error: error.message
    });
  }
};

// @desc    Get all payments (subscriptions act as payment records)
// @route   GET /api/admin/payments
// @access  Admin
exports.getAllPayments = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const payments = subscriptions.map(sub => ({
      _id: sub._id,
      transactionId: sub.transactionId,
      user: sub.userId,
      userName: sub.userId?.name || 'Unknown',
      type: sub.plan === 'monthly' ? 'Subscription' : 'Rent',
      amount: sub.price,
      status: 'completed',
      paymentMethod: sub.paymentMethod,
      createdAt: sub.createdAt
    }));

    res.status(200).json({
      success: true,
      payments
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payments',
      error: error.message
    });
  }
};

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Admin
exports.getStats = async (req, res) => {
  try {
    const [
      totalComics,
      totalChapters,
      totalUsers,
      totalSubscriptions
    ] = await Promise.all([
      Comic.countDocuments(),
      Chapter.countDocuments(),
      User.countDocuments(),
      Subscription.countDocuments({ isActive: true })
    ]);

    // Calculate total views from all comics
    const comics = await Comic.find();
    const totalViews = comics.reduce((sum, comic) => sum + (comic.views || 0), 0);

    res.status(200).json({
      success: true,
      totalComics,
      totalChapters,
      totalUsers,
      totalViews,
      activeSubscriptions: totalSubscriptions
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stats',
      error: error.message
    });
  }
};

// @desc    Fix premium users without subscription records
// @route   POST /api/admin/fix-subscriptions
// @access  Admin
exports.fixOrphanedPremiumUsers = async (req, res) => {
  try {
    // Find all premium users
    const premiumUsers = await User.find({ isPremium: true });
    
    const fixed = [];
    const skipped = [];
    
    for (const user of premiumUsers) {
      // Check if user has a subscription record
      const existingSub = await Subscription.findOne({ userId: user._id, isActive: true });
      
      if (!existingSub) {
        // Create subscription record for this user
        const endDate = user.subscriptionEndDate || user.rentEndDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        
        const subscriptionData = {
          userId: user._id,
          plan: user.subscriptionType === 'rent' ? 'rent' : 'monthly',
          price: user.subscriptionType === 'rent' ? (user.rentDays * 9) : 160,
          endDate: endDate,
          paymentMethod: 'upi',
          transactionId: 'TXN_FIX_' + Date.now() + '_' + user._id.toString().slice(-4),
          isActive: true
        };
        
        const newSub = await Subscription.create(subscriptionData);
        fixed.push({
          userId: user._id,
          name: user.name,
          email: user.email,
          subscriptionId: newSub._id
        });
      } else {
        skipped.push({
          userId: user._id,
          name: user.name,
          reason: 'Already has subscription'
        });
      }
    }
    
    res.status(200).json({
      success: true,
      message: `Fixed ${fixed.length} users, skipped ${skipped.length}`,
      fixed,
      skipped
    });
  } catch (error) {
    console.error('Error fixing subscriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fixing subscriptions',
      error: error.message
    });
  }
};
