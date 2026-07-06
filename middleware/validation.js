const validateRegister = (req, res, next) => {
  const { username, password, name } = req.body;
  const errors = [];

  if (!username || typeof username !== 'string') {
    errors.push('Username is required and must be a string.');
  } else {
    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3) {
      errors.push('Username must be at least 3 characters long.');
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      errors.push('Username can only contain alphanumeric characters and underscores.');
    }
  }

  if (!password || typeof password !== 'string') {
    errors.push('Password is required and must be a string.');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (!name || typeof name !== 'string') {
    errors.push('Name is required and must be a string.');
  } else if (name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Failed',
      details: errors
    });
  }

  // Clean data
  req.body.username = username.trim();
  req.body.name = name.trim();
  next();
};

const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  const errors = [];

  if (!username || typeof username !== 'string' || !username.trim()) {
    errors.push('Username is required.');
  }

  if (!password || typeof password !== 'string' || !password) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Failed',
      details: errors
    });
  }

  next();
};

const validatePost = (req, res, next) => {
  const { title, content, category } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string') {
    errors.push('Title is required and must be a string.');
  } else if (title.trim().length < 5) {
    errors.push('Title must be at least 5 characters long.');
  } else if (title.trim().length > 100) {
    errors.push('Title must not exceed 100 characters.');
  }

  if (!content || typeof content !== 'string') {
    errors.push('Content is required and must be a string.');
  } else if (content.trim().length < 10) {
    errors.push('Content must be at least 10 characters long.');
  }

  if (!category || typeof category !== 'string' || !category.trim()) {
    errors.push('Category is required and must be a string.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation Failed',
      details: errors
    });
  }

  // Clean data
  req.body.title = title.trim();
  req.body.content = content.trim();
  req.body.category = category.trim();
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validatePost
};
