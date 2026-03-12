const User = require('../models/User');
const Subscription = require('../models/Subscription');

// Process subscription payment
exports.processSubscription = async (req, res) => {
  try {
    const { userId, plan, amount, paymentMethod, days } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let endDate;
    let subscriptionData = {};

    if (plan === 'monthly') {
      // Monthly subscription
      endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);
      
      subscriptionData = {
        userId: user._id,
        plan: 'monthly',
        price: amount || 160,
        endDate: endDate,
        paymentMethod: paymentMethod || 'card',
        transactionId: 'TXN' + Date.now(),
        isActive: true
      };
    } else if (plan === 'rent') {
      // Rent chapters
      endDate = new Date();
      endDate.setDate(endDate.getDate() + (days || 1));
      
      subscriptionData = {
        userId: user._id,
        plan: 'rent',
        price: amount || (days * 9),
        endDate: endDate,
        paymentMethod: paymentMethod || 'card',
        transactionId: 'TXN' + Date.now(),
        isActive: true
      };
    }

    // Create subscription record FIRST - if this fails, user won't be updated
    const subscription = await Subscription.create(subscriptionData);

    // Only update user if subscription was created successfully
    if (plan === 'monthly') {
      await User.findByIdAndUpdate(userId, {
        isPremium: true,
        subscriptionType: 'monthly',
        subscriptionEndDate: endDate,
        rentEndDate: null,
        rentDays: 0
      }, { new: true, runValidators: true });
    } else if (plan === 'rent') {
      await User.findByIdAndUpdate(userId, {
        isPremium: true,
        subscriptionType: 'rent',
        rentEndDate: endDate,
        rentDays: days || 1,
        subscriptionEndDate: null
      }, { new: true, runValidators: true });
    }

    // Refresh user to get updated data
    let updatedUser = await User.findById(userId);

    // Ensure user has premium tag set correctly
    if (!updatedUser.isPremium) {
      updatedUser = await User.findByIdAndUpdate(userId, { isPremium: true }, { new: true });
      console.log('Premium tag added to user:', updatedUser._id);
    }

    // Add hasPremiumAccess method to the user object for frontend use
    updatedUser.hasPremiumAccess = function() {
      if (this.subscriptionType === 'monthly') {
        return this.isPremium && this.subscriptionEndDate && this.subscriptionEndDate > new Date();
      }

      if (this.subscriptionType === 'rent') {
        return this.rentEndDate && this.rentEndDate > new Date();
      }

      return false;
    };

    console.log('Subscription created successfully:', subscription);
    console.log('User premium status:', updatedUser.isPremium);

    res.status(200).json({
      success: true,
      message: 'Subscription activated successfully',
      subscription: subscription,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isPremium: true,  // Always return true since we just set it
        subscriptionType: updatedUser.subscriptionType,
        subscriptionEndDate: updatedUser.subscriptionEndDate,
        rentEndDate: updatedUser.rentEndDate,
        rentDays: updatedUser.rentDays
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user subscription status
exports.getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get active subscription from database
    const activeSubscription = await Subscription.findOne({ 
      userId: user._id, 
      isActive: true 
    }).sort({ createdAt: -1 });

    const hasAccess = user.hasPremiumAccess();

    // Return subscription data in the format the frontend expects
    res.status(200).json({
      success: true,
      subscription: activeSubscription ? {
        _id: activeSubscription._id,
        isActive: activeSubscription.isActive,
        plan: activeSubscription.plan,
        price: activeSubscription.price,
        paymentMethod: activeSubscription.paymentMethod,
        startDate: activeSubscription.startDate,
        endDate: activeSubscription.endDate,
        isPremium: user.isPremium,
        subscriptionType: user.subscriptionType,
        hasAccess: hasAccess
      } : {
        isPremium: user.isPremium,
        subscriptionType: user.subscriptionType,
        subscriptionEndDate: user.subscriptionEndDate,
        rentEndDate: user.rentEndDate,
        rentDays: user.rentDays,
        hasAccess: hasAccess,
        isActive: false
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Cancel subscription
exports.cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Deactivate all active subscriptions
    await Subscription.updateMany(
      { userId: req.user.id, isActive: true },
      { isActive: false }
    );

    // Reset subscription data in User model and remove premium tag
    const updateData = {
      isPremium: false,  // Remove premium tag
      subscriptionType: 'free',
      subscriptionEndDate: null,
      rentEndDate: null,
      rentDays: 0
    };

    await User.findByIdAndUpdate(req.user.id, updateData);

    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};