const dotenv = require('dotenv');
// Load environment variables
dotenv.config();

const app = require('./app');
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('==================================================');
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`🌐 Dashboard URL: http://localhost:${PORT}`);
  console.log(`📖 API Docs URL:  http://localhost:${PORT}/api-docs`);
  console.log('==================================================');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`💥 Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
