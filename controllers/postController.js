const db = require('../utils/db');

// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Private (Authenticated)
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, category } = req.body;
    
    // Author details from JWT authentication middleware
    const authorName = req.user.name;
    const authorId = req.user.id;
    const createdDate = new Date().toISOString();

    const posts = await db.getPosts();

    const newPost = {
      id: `post-${Date.now()}`,
      title,
      content,
      authorName,
      authorId,
      category,
      createdDate
    };

    posts.unshift(newPost); // Add to the beginning of the array
    await db.savePosts(posts);

    return res.status(201).json({
      success: true,
      message: 'Blog post created successfully.',
      data: newPost
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all blog posts (with search, filter, and pagination)
// @route   GET /api/posts
// @access  Public
exports.getPosts = async (req, res, next) => {
  try {
    let posts = await db.getPosts();

    // 1. Filtering by Category (case-insensitive)
    if (req.query.category) {
      const categoryFilter = req.query.category.toLowerCase();
      posts = posts.filter(
        post => post.category && post.category.toLowerCase() === categoryFilter
      );
    }

    // 2. Filtering by Author Name (case-insensitive)
    if (req.query.author) {
      const authorFilter = req.query.author.toLowerCase();
      posts = posts.filter(
        post => post.authorName && post.authorName.toLowerCase().includes(authorFilter)
      );
    }

    // 3. Searching in Title and Content (case-insensitive)
    if (req.query.search) {
      const searchKeyword = req.query.search.toLowerCase();
      posts = posts.filter(
        post =>
          (post.title && post.title.toLowerCase().includes(searchKeyword)) ||
          (post.content && post.content.toLowerCase().includes(searchKeyword))
      );
    }

    // 4. Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const totalPosts = posts.length;
    const totalPages = Math.ceil(totalPosts / limit);

    // Slice results for current page
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedPosts = posts.slice(startIndex, endIndex);

    return res.status(200).json({
      success: true,
      count: paginatedPosts.length,
      pagination: {
        totalPosts,
        totalPages,
        currentPage: page,
        limit
      },
      data: paginatedPosts
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single blog post by ID
// @route   GET /api/posts/:id
// @access  Public
exports.getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const posts = await db.getPosts();
    
    const post = posts.find(p => p.id === id);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: `Blog post with ID '${id}' not found.`
      });
    }

    return res.status(200).json({
      success: true,
      data: post
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update an existing blog post
// @route   PUT /api/posts/:id
// @access  Private (Authenticated, Author only)
exports.updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, category } = req.body;
    
    const posts = await db.getPosts();
    const postIndex = posts.findIndex(p => p.id === id);

    if (postIndex === -1) {
      return res.status(404).json({
        success: false,
        error: `Blog post with ID '${id}' not found.`
      });
    }

    const post = posts[postIndex];

    // Security Check: Only the author can update their post
    if (post.authorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden. You do not have permission to update this blog post.'
      });
    }

    // Update fields if provided
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (category !== undefined) post.category = category;

    // Save updated posts back to DB
    posts[postIndex] = post;
    await db.savePosts(posts);

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully.',
      data: post
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a blog post
// @route   DELETE /api/posts/:id
// @access  Private (Authenticated, Author only)
exports.deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const posts = await db.getPosts();
    
    const post = posts.find(p => p.id === id);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: `Blog post with ID '${id}' not found.`
      });
    }

    // Security Check: Only the author can delete their post
    if (post.authorId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden. You do not have permission to delete this blog post.'
      });
    }

    // Filter out the post
    const filteredPosts = posts.filter(p => p.id !== id);
    await db.savePosts(filteredPosts);

    return res.status(200).json({
      success: true,
      message: `Blog post with ID '${id}' has been successfully deleted.`
    });
  } catch (err) {
    next(err);
  }
};
