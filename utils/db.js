const fs = require('fs').promises;
const path = require('path');

const POSTS_FILE = path.join(__dirname, '../data/posts.json');
const USERS_FILE = path.join(__dirname, '../data/users.json');

// Helper to ensure directory and file exist
async function ensureFileExists(filePath, defaultData = []) {
  try {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.access(filePath);
  } catch (err) {
    // If folder or file does not exist, create it with default data
    await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2), 'utf-8');
  }
}

// Atomic write helper to prevent data corruption
async function writeAtomic(filePath, data) {
  const tempPath = `${filePath}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, filePath);
}

const db = {
  async getPosts() {
    await ensureFileExists(POSTS_FILE, []);
    const data = await fs.readFile(POSTS_FILE, 'utf-8');
    return JSON.parse(data);
  },

  async savePosts(posts) {
    await ensureFileExists(POSTS_FILE, []);
    await writeAtomic(POSTS_FILE, posts);
  },

  async getUsers() {
    await ensureFileExists(USERS_FILE, []);
    const data = await fs.readFile(USERS_FILE, 'utf-8');
    return JSON.parse(data);
  },

  async saveUsers(users) {
    await ensureFileExists(USERS_FILE, []);
    await writeAtomic(USERS_FILE, users);
  }
};

module.exports = db;
