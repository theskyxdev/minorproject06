const jwt = require('jsonwebtoken');
const db = require('../utils/db');

module.exports = async (req, res, next) => {
  try {
    // 1. Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No authentication token provided.'
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_blog_key_2026_jwt_token');

    // 3. Find user in the database to ensure they still exist
    const users = await db.getUsers();
    const user = users.find(u => u.id === decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User session no longer valid. User does not exist.'
      });
    }

    // 4. Attach user context to request object
    req.user = {
      id: user.id,
      username: user.username,
      name: user.name
    };

    next();
  } catch (err) {
    let message = 'Invalid or expired authentication token.';
    if (err.name === 'TokenExpiredError') {
      message = 'Authentication token has expired. Please log in again.';
    }
    
    return res.status(401).json({
      success: false,
      error: message
    });
  }
};
