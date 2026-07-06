const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const errorHandler = require('./middleware/errorHandler');
const db = require('./utils/db');

const app = express();

// 1. Core Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve visual landing page (static files)
app.use(express.static(path.join(__dirname, 'public')));

// 2. Swagger Documentation Setup
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Blog REST API',
      version: '1.0.0',
      description: 'A comprehensive, modular RESTful API for managing blog posts with user registration and JWT authentication.',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
        description: 'Local Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'apiKey',
          name: 'Authorization',
          in: 'header',
          description: 'Enter your JWT token in the format: Bearer <token>'
        }
      }
    }
  },
  // Path to the API docs
  apis: [path.join(__dirname, './routes/*.js')]
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 3. API Statistics Endpoint (for Dashboard UI)
app.get('/api/stats', async (req, res, next) => {
  try {
    const posts = await db.getPosts();
    const users = await db.getUsers();
    
    // Extract unique categories
    const categories = [...new Set(posts.map(post => post.category).filter(Boolean))];

    return res.status(200).json({
      success: true,
      stats: {
        postsCount: posts.length,
        usersCount: users.length,
        categoriesCount: categories.length,
        categories
      }
    });
  } catch (err) {
    next(err);
  }
});

// 4. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

// 5. Catch-all for undefined API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint '${req.originalUrl}' not found on this server.`
  });
});

// 6. Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
