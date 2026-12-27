# Coupon QR Management System

A production-ready full-stack MERN application for managing promotional coupon campaigns with QR code generation and verification.

## Features

- **Campaign Management** — Create campaigns with custom prefixes (OFFER, SALE2026, FESTIVE)
- **Bulk QR Generation** — Generate 10,000–1,000,000 unique coupons + QR codes via BullMQ background jobs
- **Real-time Verification** — QR scan endpoint marks coupon as used instantly
- **Manual Code Check** — Frontend page for staff to manually verify coupon codes
- **Fraud Detection** — IP-based rate limiting, repeated invalid scan blocking
- **Admin Dashboard** — Metrics, campaign management, coupon tables, scan logs
- **Bulk Export** — ZIP of QR images, CSV list, PDF coupon sheet
- **Status Tracking** — UNUSED / USED / EXPIRED / BLOCKED states

---

## Tech Stack

| Layer      | Technology |
|------------|-----------|
| Frontend   | React 18 + Vite + TypeScript + Tailwind CSS |
| State      | TanStack Query + Zustand |
| Backend    | Node.js + Express + TypeScript |
| Database   | MongoDB + Mongoose |
| Cache/Queue | Redis + BullMQ |
| Auth       | JWT |
| QR Codes   | `qrcode` npm package |
| Security   | Helmet + express-rate-limit |
| Logging    | Winston |
| Docs       | Swagger/OpenAPI |
| Container  | Docker + Docker Compose |

---

## Project Structure

```
coupon-qr-system/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Redis, env config
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic layer
│   │   ├── routes/          # Express route definitions
│   │   ├── middlewares/     # Auth, error, rate limiter, validation
│   │   ├── models/          # Mongoose schemas
│   │   ├── jobs/            # BullMQ queue + worker
│   │   ├── utils/           # Logger, response helpers, code generator
│   │   ├── validators/      # Joi validation schemas
│   │   ├── scripts/         # seed.ts
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/           # Login, Dashboard, Campaigns, Coupons, QRDownload, Verify, ScanLogs
│   │   ├── components/      # Sidebar, Header, MetricCard, CouponTable, QRPreview, StatusBadge
│   │   ├── services/        # API service functions
│   │   ├── hooks/           # React Query hooks
│   │   ├── store/           # Zustand auth store
│   │   ├── layouts/         # AdminLayout
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone / navigate to project
cd coupon-qr-system

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start all services (MongoDB + Redis + Backend + Worker + Frontend)
docker-compose up --build

# In a separate terminal — seed the database with demo admin + campaigns
docker exec coupon_backend node dist/scripts/seed.js
```

Open http://localhost:3000 in your browser.

---

### Option 2: Local Development

#### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- Redis (local or Redis Cloud)

#### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, Redis host, etc.

# Seed demo data
npm run seed

# Start dev server (with hot reload)
npm run dev
```

Backend runs at: http://localhost:5000
Swagger docs: http://localhost:5000/api/docs

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:3000

#### Start QR Worker (optional — needed for QR file generation)

```bash
cd backend
npm run worker
```

---

## Default Credentials

```
Email:    admin@example.com
Password: change-me-admin-password
```

---

## API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login → returns JWT |
| GET  | `/api/admin/profile` | Get current admin profile |
| GET  | `/api/admin/dashboard/stats` | Dashboard metrics |

### Campaigns

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/campaign` | Create campaign |
| POST | `/api/campaign/generate-coupons` | Trigger bulk generation (background) |
| GET  | `/api/campaign` | List campaigns (paginated) |
| GET  | `/api/campaign/:id` | Get campaign details + stats |
| PATCH | `/api/campaign/:id/status` | Update campaign status |

### Coupons

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/coupons` | List coupons (filterable + paginated) |
| GET | `/api/coupons/:id` | Get single coupon |
| GET | `/api/coupons/stats` | Coupon status counts |
| PATCH | `/api/coupons/:id/block` | Block a coupon |

### Verification

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/verify/:couponCode` | Verify + mark as USED |
| GET  | `/api/verify/check/:couponCode` | Check only (no state change) |
| POST | `/api/scan` | Scan via POST body |
| GET  | `/api/verify/logs` | Scan logs (admin) |

### Export

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/export/qr?campaignId=` | Download QR codes as ZIP |
| GET | `/api/export/csv?campaignId=` | Download CSV coupon list |
| GET | `/api/export/pdf?campaignId=` | Download PDF coupon sheet |

---

## Sample Workflow

### 1. Create Campaign

```bash
POST /api/campaign
Authorization: Bearer <token>

{
  "name": "Summer Sale 2026",
  "prefix": "SALE2026",
  "totalCoupons": 10000,
  "startNumber": 1,
  "description": "Summer promotion coupons"
}
```

### 2. Generate Coupons + QR Codes

```bash
POST /api/campaign/generate-coupons
Authorization: Bearer <token>

{
  "campaignId": "<campaign_id>"
}

# Response (202 Accepted):
{
  "success": true,
  "message": "QR code generation started for 10000 coupons",
  "data": { "jobId": "123" }
}
```

Generated codes:
```
SALE202600001
SALE202600002
SALE202600003
...
SALE202610000
```

### 3. Verify a Coupon (QR Scan)

```
GET /api/verify/SALE202600042

# Valid response:
{
  "success": true,
  "data": {
    "valid": true,
    "message": "Coupon is valid and has been marked as used",
    "status": "unused",
    "couponCode": "SALE202600042",
    "campaignName": "Summer Sale 2026"
  }
}

# Invalid response:
{
  "success": true,
  "data": {
    "valid": false,
    "message": "Coupon has already been used"
  }
}
```

---

## Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/coupon_qr_db` |
| `JWT_SECRET` | JWT signing secret | *(required)* |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `QR_BASE_URL` | Verification URL prefix for QR content | `http://localhost:5000/api/verify` |
| `QR_STORAGE_PATH` | Directory to store QR PNG files | `./uploads/qrcodes` |
| `ADMIN_EMAIL` | Seed admin email | `admin@example.com` |
| `ADMIN_PASSWORD` | Seed admin password | `change-me-admin-password` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

### Frontend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## Performance Notes

- **MongoDB**: Compound indexes on `couponCode + status`, `campaignId + status`, and `ipAddress + valid` for fast lookups
- **Batch Inserts**: Coupons are inserted in batches of 500 to avoid memory issues with large datasets
- **Concurrent QR Generation**: QR files are generated 50 at a time concurrently using `Promise.all`
- **Lean Queries**: All read-only queries use `.lean()` for minimal memory usage
- **TTL Index**: Scan logs auto-expire after 1 year
- **Rate Limiting**: Auth (10 req/15min), Verify (30 req/min), Global (100 req/min)

---

## Security

- JWT authentication with expiry
- Bcrypt password hashing (12 rounds)
- Helmet.js security headers
- IP-based fraud detection (blocks IP after 20 invalid scans in 10 minutes)
- Input validation via Joi on all endpoints
- Rate limiting per endpoint category
- Password never returned in API responses

---

## Production Deployment

```bash
# Set strong secrets in docker-compose environment
JWT_SECRET=your_very_long_random_secret_here
ADMIN_PASSWORD=StrongPassword123!
CORS_ORIGIN=https://your-domain.com
QR_BASE_URL=https://api.your-domain.com/api/verify

# Deploy
docker-compose -f docker-compose.yml up -d --build

# Seed
docker exec coupon_backend node dist/scripts/seed.js
```
