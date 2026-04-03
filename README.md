# Finance Dashboard API

A production-quality REST API backend for a finance dashboard system with **role-based access control**, **financial records management**, and **aggregated dashboard analytics**.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | SQLite (`better-sqlite3`) |
| Authentication | JWT (`jsonwebtoken`) |
| Validation | Zod |
| Password Hashing | bcryptjs |
| API Docs | Swagger UI (OpenAPI 3.0) |
| Security Headers | Helmet.js |

## Project Structure

```
├── src/
│   ├── config/
│   │   ├── database.js        # SQLite connection + auto-migrations
│   │   └── swagger.js         # OpenAPI 3.0 spec configuration
│   ├── middleware/
│   │   ├── auth.js            # JWT verification middleware
│   │   ├── rbac.js            # Role-Based Access Control
│   │   ├── validate.js        # Zod request validation
│   │   └── errorHandler.js    # Global error + 404 handler
│   ├── modules/
│   │   ├── auth/              # Registration, login, /me
│   │   ├── users/             # User management (admin only)
│   │   ├── records/           # Financial CRUD + filtering
│   │   └── dashboard/         # Aggregations and analytics
│   ├── utils/
│   │   ├── ApiError.js        # Custom error class with factory methods
│   │   ├── ApiResponse.js     # Consistent response envelope
│   │   └── pagination.js      # Pagination helpers
│   └── app.js                 # Express app setup
├── seeds/
│   └── seed.js                # Demo data seed script
├── server.js                  # Entry point
├── .env.example               # Environment variable reference
└── README.md
```

## Getting Started

### 1. Prerequisites

- Node.js 18 or higher
- npm

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

The default `.env.example` values work out of the box for local development. The only value you'd want to change is `JWT_SECRET` for any deployment.

### 4. Seed the Database

```bash
npm run seed
```

This creates the SQLite database (`finance.db`), runs all schema migrations, and inserts:
- **3 demo users** (one per role)
- **40 financial records** with 12 months of realistic salary history

### 5. Start the Server

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

The API will be available at: **http://localhost:3000**

---

## API Documentation

Interactive Swagger UI is available at:
**http://localhost:3000/api/docs**

Raw OpenAPI JSON spec: **http://localhost:3000/api/docs.json**

---

## Demo Credentials

After running the seed script, use these to test:

| Email | Password | Role |
|-------|----------|------|
| `admin@finance.dev` | `Admin@123` | admin |
| `analyst@finance.dev` | `Analyst@123` | analyst |
| `viewer@finance.dev` | `Viewer@123` | viewer |

---

## API Reference

### Base URL
```
http://localhost:3000/api
```

### Response Format

All responses follow a consistent envelope:

**Success:**
```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { ... },
  "meta": { "total": 40, "page": 1, "limit": 10, "totalPages": 4 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed. Please check your input.",
  "details": {
    "amount": "Amount must be a positive number",
    "date": "Date must be in YYYY-MM-DD format"
  }
}
```

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login + receive JWT |
| GET | `/auth/me` | Required | Get current user profile |

**Login example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@finance.dev","password":"Admin@123"}'
```

Use the returned `token` as a Bearer token in all subsequent requests:
```
Authorization: Bearer <token>
```

### User Management (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users (paginated) |
| GET | `/users/:id` | Get user by ID |
| PATCH | `/users/:id/role` | Change user role |
| PATCH | `/users/:id/status` | Activate/deactivate user |
| DELETE | `/users/:id` | Delete user |

### Financial Records

| Method | Endpoint | Required Role | Description |
|--------|----------|---------------|-------------|
| GET | `/records` | viewer+ | List records (with filters) |
| GET | `/records/:id` | viewer+ | Get a single record |
| POST | `/records` | analyst, admin | Create a record |
| PUT | `/records/:id` | analyst, admin | Update a record |
| DELETE | `/records/:id` | admin | Soft-delete a record |

**Filter parameters for GET /records:**

| Param | Type | Description |
|-------|------|-------------|
| `type` | `income` \| `expense` | Filter by type |
| `category` | string | Partial match on category |
| `startDate` | YYYY-MM-DD | Filter from this date |
| `endDate` | YYYY-MM-DD | Filter up to this date |
| `search` | string | Search in notes + category |
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 10, max: 100) |

**Example:**
```bash
curl "http://localhost:3000/api/records?type=expense&category=food&startDate=2025-01-01" \
  -H "Authorization: Bearer <token>"
```

### Dashboard Analytics

| Method | Endpoint | Required Role | Description |
|--------|----------|---------------|-------------|
| GET | `/dashboard/summary` | viewer+ | Total income, expenses, net balance |
| GET | `/dashboard/by-category` | analyst, admin | Category-wise breakdown |
| GET | `/dashboard/trends` | analyst, admin | Monthly/weekly trends |
| GET | `/dashboard/recent` | viewer+ | Recent transactions |

**Trends parameters:**
- `period=monthly` (default) or `period=weekly`
- `months=12` — how many past months (for monthly)
- `weeks=8` — how many past weeks (for weekly)

---

## Role Permissions

| Action | Viewer | Analyst | Admin |
|--------|:------:|:-------:|:-----:|
| Login / view own profile | ✅ | ✅ | ✅ |
| View financial records | ✅ | ✅ | ✅ |
| View basic dashboard summary | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| Create financial records | ❌ | ✅ | ✅ |
| Update financial records | ❌ | ✅ | ✅ |
| View category breakdown | ❌ | ✅ | ✅ |
| View trends analytics | ❌ | ✅ | ✅ |
| Delete financial records | ❌ | ❌ | ✅ |
| Manage users (CRUD) | ❌ | ❌ | ✅ |

---

## Data Model

### User
```
id          UUID (primary key)
name        string
email       string (unique)
password    bcrypt hash
role        enum: viewer | analyst | admin
status      enum: active | inactive
created_at  ISO datetime
updated_at  ISO datetime
```

### Financial Record
```
id          UUID (primary key)
user_id     UUID (foreign key → users)
amount      decimal (> 0)
type        enum: income | expense
category    string
date        YYYY-MM-DD
notes       string (optional)
is_deleted  boolean (soft delete flag)
created_at  ISO datetime
updated_at  ISO datetime
```

---

## Assumptions & Design Decisions

1. **SQLite over PostgreSQL** — Chosen for zero-configuration setup. The codebase is structured so swapping to PostgreSQL would only require changing the database adapter in `src/config/database.js`.

2. **Module-based structure** — Each feature (auth, users, records, dashboard) owns its own routes, controller, and service. This is easier to navigate than flat layer-based structures (routes/, controllers/, services/).

3. **Soft delete** — Financial records are never physically deleted. `is_deleted = 1` hides them from all queries. This preserves financial audit trails, which is critical in finance systems.

4. **JWT re-fetches user** — The auth middleware loads the user from the database on every request (not just from the JWT payload). This ensures that role changes and account deactivations take effect immediately without requiring token re-issue.

5. **Consistent response envelope** — Every API response follows `{ success, message, data, meta }`. This simplifies frontend integration and error handling.

6. **Zod validation** — Schemas are defined once and reused for both validation and documentation. Errors are formatted as a flat `{ field: "message" }` map for easy frontend consumption.

7. **No role registration default** — New users register as `viewer` by default. Admins must manually promote users to `analyst` or `admin` roles.

---

## Health Check

```bash
curl http://localhost:3000/api/health
```

```json
{
  "success": true,
  "message": "Finance API is running",
  "version": "1.0.0",
  "timestamp": "2025-04-01T00:00:00.000Z",
  "environment": "development"
}
```
