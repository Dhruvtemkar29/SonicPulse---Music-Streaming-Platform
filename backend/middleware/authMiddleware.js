const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'sonicpulse_super_secret_jwt_key_2026';

// Attaches req.userId from Bearer token, or falls back to default demo user
async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      req.userId = decoded.userId;
      return next();
    }

    // Fallback to default demo user so unauthenticated browsing works seamlessly
    const demoUser = await User.findOne({ email: 'alex@sonicpulse.app' });
    if (demoUser) {
      req.userId = demoUser._id;
    }
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

module.exports = authMiddleware;
