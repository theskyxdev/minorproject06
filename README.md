# Blog REST API with CRUD Operations 📝⚡

A production-ready, feature-rich **Blog REST API** built using **Node.js** and **Express.js**. This backend service supports full CRUD operations, input validation, and secure password-hashed user registration and login with JWT tokens. 

To go above and beyond the requirements, this project integrates **advanced search, filtering, and pagination**, a **fully interactive Swagger UI documentation dashboard**, and a **premium visual developer console landing page** where users can test queries directly in the browser.

---

## 🚀 Features

- **Standard CRUD Endpoints**: Create, Read, Update, and Delete blog posts.
- **Data Persistence**: Uses a clean repository pattern with atomic JSON files (`data/posts.json` and `data/users.json`) to allow out-of-the-box operation without setting up external database servers.
- **JWT Authentication & Authorization**: Includes endpoint security rules where only authenticated authors can create posts, and updates or deletions are strictly verified against the author's identity.
- **Advanced Querying**:
  - **Keyword Search**: Case-insensitive text query matching across title and content.
  - **Category Filter**: Filter blog posts by specific categories.
  - **Author Filter**: Filter blog posts written by specific author profiles.
  - **Pagination**: Configurable page parameters (`page` and `limit`) with JSON metadata details.
- **API Documentation**: Fully interactive Swagger 3.0 specifications served at `/api-docs`.
- **Developer Landing Page**: A visually stunning glassmorphism dashboard served at `/` featuring live stats, interactive API request testing console, and code snippets.

---

## 🛠️ Tech Stack

- **Backend**: Node.js & Express.js
- **Authentication**: JWT (JSON Web Tokens) & BcryptJS (Password Hashing)
- **Interactive Documentation**: Swagger UI & Swagger JSDoc
- **Configuration & Security**: Dotenv, CORS
- **Development**: Nodemon

---

## 📂 Project Structure

```text
blog-rest-api/
├── data/                  # Persistent data storage files
│   ├── posts.json         # Seeded sample posts
│   └── users.json         # User profiles
├── middleware/            # Custom express middlewares
│   ├── auth.js            # JWT auth validation
│   ├── validation.js      # Input fields structure checking
│   └── errorHandler.js    # Global exception handler
├── controllers/           # Route handler controllers
│   ├── authController.js  # Registration and Login logic
│   └── postController.js  # CRUD and Query filters
├── routes/                # Express router endpoints
│   ├── authRoutes.js      # Register & login paths
│   └── postRoutes.js      # Blog post routes
├── public/                # Static folder for frontend landing page
│   ├── index.html         # Visual API console dashboard
│   └── css/style.css      # Premium UI styles stylesheet
├── utils/                 # Utility files
│   └── db.js              # Read/write database wrapper (atomic)
├── .env                   # Configuration settings
├── app.js                 # Express Application config
├── server.js              # Application server listener
├── package.json           # npm metadata & script runner
└── README.md              # Project documentation
```

---

## 📥 Installation & Setup

Follow these steps to run the project locally:

### 1. Clone or Copy the Files
Ensure you are in the workspace folder:
```bash
cd C:\Users\asus\.gemini\antigravity\scratch\blog-rest-api
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Configuration
A `.env` file is already created in the root directory. Feel free to customize its parameters:
```env
PORT=5000
JWT_SECRET=super_secret_blog_key_2026_jwt_token
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. Start the Application
Run in **Development Mode** (with hot-reloading active):
```bash
npm run dev
```
Or run in **Production Mode**:
```bash
npm start
```

Once started, the console will output:
```text
==================================================
🚀 Server running in development mode
🌐 Dashboard URL: http://localhost:5000
📖 API Docs URL:  http://localhost:5000/api-docs
==================================================
```

---

## 🗺️ API Routes Reference

### Authentication Endpoints
- **`POST /api/auth/register`**: Creates an Author user. Requires `username`, `password`, and `name` in the request body.
- **`POST /api/auth/login`**: Authenticates user and returns JWT. Requires `username` and `password`.

### Blog Posts Endpoints
- **`GET /api/posts`**: Retrieves all posts. Supports pagination, filter, and search.
- **`GET /api/posts/:id`**: Retrieves a single post by ID.
- **`POST /api/posts`**: Creates a new post. *Requires Bearer Token*. Body requires `title`, `content`, and `category`.
- **`PUT /api/posts/:id`**: Modifies an existing post. *Requires Bearer Token & Author Ownership*.
- **`DELETE /api/posts/:id`**: Deletes a post. *Requires Bearer Token & Author Ownership*.

---

## 🧪 Testing Instructions

You can test the Blog API using three distinct methods:

### Method A: Interactive Visual Dashboard (Recommended)
1. Open your browser and go to `http://localhost:5000`
2. Scroll to the **Interactive API Playground**.
3. Select any route on the left side, or type values manually.
4. Click **Send Request** to watch responses render inside the developer console.
5. When registering or logging in, the playground automatically stores the JWT token for future authenticated requests.

### Method B: Swagger UI Documentation
1. Navigate to `http://localhost:5000/api-docs`
2. Expand any route and click **Try it out**.
3. Fill in fields and click **Execute**.
4. For private endpoints, obtain a token from `/api/auth/login`, click **Authorize** at the top, and input `Bearer YOUR_TOKEN`.

### Method C: Command Line (Curl)
Below are copy-pasteable command examples:

#### 1. Register a new user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"johndoe\", \"password\": \"secret123\", \"name\": \"John Doe\"}"
```

#### 2. Log in to get the token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"johndoe\", \"password\": \"secret123\"}"
```

#### 3. Fetch all posts (Paginated & Filtered)
```bash
curl -X GET "http://localhost:5000/api/posts?category=Technology&search=Node&page=1&limit=5"
```

#### 4. Create a blog post (Replace `YOUR_TOKEN_HERE` with JWT)
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"title\": \"Express.js Best Practices\", \"content\": \"How to build modular REST APIs using routers...\", \"category\": \"Software Engineering\"}"
```
