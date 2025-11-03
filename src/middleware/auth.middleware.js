const User = require('../models/user.model');

// Check if user is authenticated
exports.isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    
    // Save the original URL to redirect back after login
    req.session.returnTo = req.originalUrl;
    
    // For API requests, send JSON error
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    
    // For browser requests, redirect to login
    return res.redirect('/login');
};

// Attach user to request object (optional - for accessing user data)
exports.attachUser = async (req, res, next) => {
    try {
        if (req.session && req.session.userId) {
            const user = await User.findById(req.session.userId).select('-password');
            req.user = user;
        }
        next();
    } catch (error) {
        next(error);
    }
};