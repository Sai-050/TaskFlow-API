# 🚀 TaskFlow API

> **Production-ready REST API** for task management — built with Node.js, Express.js & MongoDB.

---

## 📁 Project Structure

```
taskflow-api/
├── server.js                   # Entry point
├── .env                        # Environment variables (never commit!)
├── .env.example                # Template for environment variables
├── .gitignore
├── package.json
│
├── config/
│   └── db.js                   # MongoDB connection
│
├── models/
│   ├── User.js                 # User Mongoose schema + password hashing
│   └── Task.js                 # Task Mongoose schema + virtuals
│
├── controllers/
│   ├── authController.js       # Register, Login, GetMe
│   └── taskController.js       # Full CRUD for tasks
│
├── routes/
│   ├── authRoutes.js           # /api/v1/auth/*
│   └── taskRoutes.js           # /api/v1/tasks/*
│
└── middleware/
    ├── auth.js                 # JWT protect + RBAC authorise
    ├── errorHandler.js         # Global error handler
    ├── notFound.js             # 404 catch-all
    └── validate.js             # express-validator wrapper
```

---

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your values (MongoDB URI, JWT secret, etc.)
```

### 3. Start the Server

```bash
# Development (auto-restart with nodemon)
npm run dev

# Production
npm start
```

The API will be available at: `http://localhost:5000`

---

## 🔐 Authentication Endpoints

| Method | Endpoint              | Access  | Description          |
|--------|-----------------------|---------|----------------------|
| POST   | `/api/v1/auth/register` | Public  | Register new user    |
| POST   | `/api/v1/auth/login`    | Public  | Login & get JWT      |
| GET    | `/api/v1/auth/me`       | Private | Get current profile  |

---

## ✅ Task Endpoints

All task endpoints require a valid **Bearer token** in the `Authorization` header.

| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | `/api/v1/tasks`       | Get all tasks (filtered + paginated) |
| POST   | `/api/v1/tasks`       | Create a new task                    |
| GET    | `/api/v1/tasks/:id`   | Get a single task                    |
| PUT    | `/api/v1/tasks/:id`   | Update a task                        |
| DELETE | `/api/v1/tasks/:id`   | Delete a task (soft delete)          |

---

## 📝 API Usage Examples

### Register

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "data": {
    "user": {
      "id": "665abc...",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "user"
    }
  }
}
```

---

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "secret123"
}
```

---

### Create Task

```http
POST /api/v1/tasks
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "title": "Build TaskFlow API",
  "description": "Complete Node.js REST API with auth and CRUD",
  "priority": "high",
  "status": "in-progress",
  "dueDate": "2025-12-31",
  "tags": ["backend", "nodejs", "mongodb"]
}
```

---

### Get All Tasks (with filters)

```http
GET /api/v1/tasks?status=todo&priority=high&page=1&limit=5&sortBy=createdAt&order=desc
Authorization: Bearer <your_jwt_token>
```

**Response (200):**
```json
{
  "success": true,
  "total": 42,
  "page": 1,
  "totalPages": 9,
  "count": 5,
  "data": {
    "tasks": [ ... ]
  }
}
```

---

### Update Task

```http
PUT /api/v1/tasks/665abc123
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "status": "completed"
}
```

---

### Delete Task

```http
DELETE /api/v1/tasks/665abc123
Authorization: Bearer <your_jwt_token>
```

---

## 🔍 Query Parameters (GET /tasks)

| Parameter | Type   | Description                                         |
|-----------|--------|-----------------------------------------------------|
| `status`  | string | Filter by status: `todo`, `in-progress`, `completed`, `cancelled` |
| `priority`| string | Filter by priority: `low`, `medium`, `high`, `urgent` |
| `page`    | number | Page number (default: 1)                            |
| `limit`   | number | Results per page (default: 10)                      |
| `sortBy`  | string | Field to sort by (default: `createdAt`)             |
| `order`   | string | `asc` or `desc` (default: `desc`)                   |

---

## 🛡️ Security Features

- **Password hashing** – bcrypt with configurable salt rounds (default: 12)
- **JWT authentication** – Stateless token-based auth (7-day expiry by default)
- **Token validation** – Expired vs invalid token differentiation
- **User ownership** – Users can only access their own tasks
- **Input validation** – express-validator on all request bodies
- **Mass-assignment protection** – Only whitelisted fields are updated
- **Email enumeration prevention** – Generic login error messages
- **Soft delete** – Tasks are flagged as inactive, not physically removed

---

## 🏗️ Architecture

| Layer        | Technology         | Purpose                             |
|--------------|--------------------|-------------------------------------|
| Framework    | Express.js v4      | HTTP server & routing               |
| Database     | MongoDB + Mongoose | Data persistence & schema ODM       |
| Auth         | JSON Web Tokens    | Stateless authentication            |
| Hashing      | bcryptjs           | Password security                   |
| Validation   | express-validator  | Request body validation             |
| Logging      | morgan             | HTTP request logging                |
| Config       | dotenv             | Environment variable management     |

---

## 📦 Dependencies

```json
{
  "express":            "^4.19.2",
  "mongoose":           "^8.4.1",
  "jsonwebtoken":       "^9.0.2",
  "bcryptjs":           "^2.4.3",
  "express-validator":  "^7.1.0",
  "dotenv":             "^16.4.5",
  "cors":               "^2.8.5",
  "morgan":             "^1.10.0"
}
```

---

## 🚀 Deployment

### Environment Variables for Production

| Variable           | Description                             |
|--------------------|-----------------------------------------|
| `PORT`             | Server port (default: 5000)             |
| `NODE_ENV`         | `production`                            |
| `MONGO_URI`        | MongoDB Atlas connection string         |
| `JWT_SECRET`       | Strong random string (≥64 chars)        |
| `JWT_EXPIRES_IN`   | Token lifetime (e.g., `7d`, `24h`)      |
| `BCRYPT_SALT_ROUNDS`| bcrypt rounds (10–12 recommended)      |

### Platforms
- **Railway** – Connect GitHub repo, set env vars, deploy
- **Render** – Free tier available, set build command `npm install`
- **Heroku** – Use `Procfile`: `web: node server.js`
- **Docker** – Add a `Dockerfile` based on `node:18-alpine`

---

## 📄 License

MIT © TaskFlow Team
