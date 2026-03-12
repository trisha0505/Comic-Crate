const Settings = require('../models/Settings');

// @desc    Get settings
// @route   GET /api/settings
// @access  Public
exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ singleton: true });
    
    // If no settings exist, create default settings
    if (!settings) {
      settings = await Settings.create({ singleton: true });
    }
    
    res.status(200).json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
};

// @desc    Update settings
// @route   PUT /api/settings
// @access  Admin
exports.updateSettings = async (req, res) => {
  try {
    const updates = req.body;
    
    let settings = await Settings.findOne({ singleton: true });
    
    if (!settings) {
      // Create settings if they don't exist
      settings = await Settings.create({ ...updates, singleton: true });
    } else {
      // Update existing settings
      Object.keys(updates).forEach(key => {
        if (key !== 'singleton' && key !== '_id') {
          settings[key] = updates[key];
        }
      });
      await settings.save();
    }
    
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      settings
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings',
      error: error.message
    });
  }
};

// @desc    Get public settings (for maintenance mode check)
// @route   GET /api/settings/public
// @access  Public
exports.getPublicSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ singleton: true });
    
    if (!settings) {
      settings = await Settings.create({ singleton: true });
    }
    
    // Only return public-safe settings
    res.status(200).json({
      success: true,
      settings: {
        maintenanceMode: settings.maintenanceMode,
        maintenanceMessage: settings.maintenanceMessage,
        siteName: settings.siteName,
        siteTagline: settings.siteTagline,
        monthlyPrice: settings.monthlyPrice,
        rentPricePerDay: settings.rentPricePerDay,
        enableMonthlyPlan: settings.enableMonthlyPlan,
        enableRentPlan: settings.enableRentPlan,
        currency: settings.currency
      }
    });
  } catch (error) {
    console.error('Error fetching public settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
};
