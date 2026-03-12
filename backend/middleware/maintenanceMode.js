const Settings = require('../models/Settings');

const maintenanceMode = async (req, res, next) => {
  try {
    // Skip maintenance check for admin routes and settings endpoints
    if (req.path.startsWith('/api/admin') || 
        req.path.startsWith('/api/settings') || 
        req.path === '/api/health') {
      return next();
    }

    const settings = await Settings.findOne({ singleton: true });
    
    if (settings && settings.maintenanceMode) {
      return res.status(503).json({
        success: false,
        maintenance: true,
        message: settings.maintenanceMessage || 'Site is under maintenance'
      });
    }
    
    next();
  } catch (error) {
    // If there's an error checking maintenance mode, allow the request through
    console.error('Maintenance mode check error:', error);
    next();
  }
};

module.exports = maintenanceMode;
