const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../utils/db');

// @desc    Register a new user (Author)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { username, password, name } = req.body;

    const users = await db.getUsers();

    // Check if username already exists
    const userExists = users.find(
      u => u.username.toLowerCase() === username.toLowerCase()
    );

    if (userExists) {
      return res.status(409).json({
        success: false,
        error: 'Username is already taken.'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user object
    const newUser = {
      id: `user-${Date.now()}`,
      username: username.toLowerCase(),
      name,
      password: hashedPassword
    };

    // Save to file
    users.push(newUser);
    await db.saveUsers(users);

    // Prepare response (omit password)
    const userResponse = {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name
    };

    return res.status(201).json({
      success: true,
      message: 'User registered successfully as an Author.',
      data: userResponse
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Authenticate user and get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const users = await db.getUsers();

    // Find user
    const user = users.find(
      u => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password.'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid username or password.'
      });
    }

    // Create JWT Token
    const payload = {
      id: user.id,
      username: user.username
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_blog_key_2026_jwt_token',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token: `Bearer ${token}`,
      user: {
        id: user.id,
        username: user.username,
        name: user.name
      }
    });
  } catch (err) {
    next(err);
  }
};
