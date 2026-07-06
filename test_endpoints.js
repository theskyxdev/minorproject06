const app = require('./app');
const assert = require('assert');

// We use dynamic port 0 to prevent conflicts during testing
const PORT = 0;
let server;
let baseUrl;
let token;
let createdPostId;

// Colors for terminal logs
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const RESET = '\x1b[0m';
const CYAN = '\x1b[36m';

function logSuccess(msg) {
  console.log(`${GREEN}✔ PASS:${RESET} ${msg}`);
}

function logError(msg, err) {
  console.log(`${RED}✘ FAIL:${RESET} ${msg}`);
  if (err) console.error(err);
}

// Start testing
async function runTests() {
  console.log(`${CYAN}Starting Blog REST API Endpoints Verification...${RESET}\n`);

  server = app.listen(PORT, async () => {
    const address = server.address();
    baseUrl = `http://localhost:${address.port}`;
    console.log(`Test server running on ${baseUrl}\n`);

    try {
      // 1. GET /api/posts - Fetch seeded posts
      await testGetPosts();

      // 2. GET /api/posts/:id - Fetch single post
      await testGetSinglePost();

      // 3. POST /api/auth/register - Register new author
      await testRegisterAuthor();

      // 4. POST /api/auth/login - Login and obtain JWT
      await testLoginAuthor();

      // 5. POST /api/posts - Create post (Authenticated)
      await testCreatePost();

      // 6. GET /api/posts - Verify search & filters
      await testSearchAndFilters();

      // 7. PUT /api/posts/:id - Update post (Authenticated & Owner)
      await testUpdatePost();

      // 8. PUT /api/posts/:id - Update post permission check (unauthorized author)
      await testUpdatePostUnauthorized();

      // 9. DELETE /api/posts/:id - Delete post (Authenticated & Owner)
      await testDeletePost();

      console.log(`\n${GREEN}All REST API endpoint tests completed successfully!${RESET}`);
    } catch (err) {
      console.log(`\n${RED}Endpoint tests failed!${RESET}`);
      console.error(err);
      process.exitCode = 1;
    } finally {
      server.close(() => {
        console.log('\nTest server shut down.');
      });
    }
  });
}

// --- Test Cases ---

async function testGetPosts() {
  const res = await fetch(`${baseUrl}/api/posts`);
  const body = await res.json();
  
  assert.strictEqual(res.status, 200, 'GET /api/posts should return 200');
  assert.strictEqual(body.success, true);
  assert.ok(Array.isArray(body.data), 'Posts data should be an array');
  assert.ok(body.data.length >= 3, 'Pre-seeded posts should be present');
  logSuccess('GET /api/posts - Fetched seeded posts');
}

async function testGetSinglePost() {
  const res = await fetch(`${baseUrl}/api/posts/post-1`);
  const body = await res.json();

  assert.strictEqual(res.status, 200, 'GET /api/posts/:id should return 200');
  assert.strictEqual(body.success, true);
  assert.strictEqual(body.data.id, 'post-1', 'ID should match');
  assert.ok(body.data.title, 'Title should be present');
  logSuccess('GET /api/posts/:id - Fetched single seeded post');
}

async function testRegisterAuthor() {
  const payload = {
    username: `testauthor_${Date.now()}`,
    password: 'password123',
    name: 'Test Author'
  };

  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const body = await res.json();

  assert.strictEqual(res.status, 201, 'POST /api/auth/register should return 201');
  assert.strictEqual(body.success, true);
  assert.strictEqual(body.data.username, payload.username.toLowerCase());
  
  // Store username for login
  global.tempUsername = payload.username;
  logSuccess('POST /api/auth/register - Created user account');
}

async function testLoginAuthor() {
  const payload = {
    username: global.tempUsername,
    password: 'password123'
  };

  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const body = await res.json();

  assert.strictEqual(res.status, 200, 'POST /api/auth/login should return 200');
  assert.strictEqual(body.success, true);
  assert.ok(body.token, 'Token should be returned');
  assert.ok(body.token.startsWith('Bearer '), 'Token should be bearer format');
  
  token = body.token;
  logSuccess('POST /api/auth/login - Logged in and retrieved JWT');
}

async function testCreatePost() {
  const payload = {
    title: 'Testing Blog REST API Creation',
    content: 'This blog post is automatically generated to verify our backend implementation works.',
    category: 'Verification Testing'
  };

  const res = await fetch(`${baseUrl}/api/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify(payload)
  });
  const body = await res.json();

  assert.strictEqual(res.status, 201, 'POST /api/posts should return 201');
  assert.strictEqual(body.success, true);
  assert.strictEqual(body.data.title, payload.title);
  assert.strictEqual(body.data.authorName, 'Test Author', 'Author name should match authenticated user');
  
  createdPostId = body.data.id;
  logSuccess('POST /api/posts - Created new post with JWT validation');
}

async function testSearchAndFilters() {
  // Test search query
  const resSearch = await fetch(`${baseUrl}/api/posts?search=Testing`);
  const bodySearch = await resSearch.json();
  assert.strictEqual(bodySearch.success, true);
  assert.ok(bodySearch.data.some(p => p.id === createdPostId), 'Search should locate the newly created post');

  // Test category filter
  const resCategory = await fetch(`${baseUrl}/api/posts?category=Verification Testing`);
  const bodyCategory = await resCategory.json();
  assert.strictEqual(bodyCategory.success, true);
  assert.ok(bodyCategory.data.length > 0);
  assert.strictEqual(bodyCategory.data[0].category, 'Verification Testing');

  logSuccess('GET /api/posts?search/category - Search and filtering options verified');
}

async function testUpdatePost() {
  const payload = {
    title: 'Testing Blog REST API Creation (Updated)',
    content: 'This content has been modified programmatically during verification tests.',
    category: 'Verification Testing'
  };

  const res = await fetch(`${baseUrl}/api/posts/${createdPostId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify(payload)
  });
  const body = await res.json();

  assert.strictEqual(res.status, 200, 'PUT /api/posts/:id should return 200');
  assert.strictEqual(body.success, true);
  assert.strictEqual(body.data.title, payload.title);
  logSuccess('PUT /api/posts/:id - Updated post details by author owner');
}

async function testUpdatePostUnauthorized() {
  const payload = {
    title: 'Hacked Title'
  };

  // We make a dummy fake token or use another registered user's token
  // Let's create a fake token to check authorization failure
  const fakeToken = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXItZmFrZSIsInVzZXJuYW1lIjoiZmFrZSJ9.signature';

  const res = await fetch(`${baseUrl}/api/posts/${createdPostId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': fakeToken
    },
    body: JSON.stringify(payload)
  });

  // Since fakeToken is not in users database, auth middleware will reject it with 401
  assert.strictEqual(res.status, 401, 'Unauthorized token should be rejected with 401');
  logSuccess('PUT /api/posts/:id - Rejected invalid token request');
}

async function testDeletePost() {
  const res = await fetch(`${baseUrl}/api/posts/${createdPostId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': token
    }
  });
  const body = await res.json();

  assert.strictEqual(res.status, 200, 'DELETE /api/posts/:id should return 200');
  assert.strictEqual(body.success, true);

  // Verify it is actually gone
  const getRes = await fetch(`${baseUrl}/api/posts/${createdPostId}`);
  assert.strictEqual(getRes.status, 404, 'Post should be missing (404) after deletion');

  logSuccess('DELETE /api/posts/:id - Deleted post and verified removal');
}

// Run test suite
runTests().catch(console.error);
