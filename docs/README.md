# OMC Backend

REST API backend for the Olmosq Mobile App (React Native).

## Features

- ✅ RESTful API with Express + TypeScript
- ✅ JWT Bearer token authentication
- ✅ Prisma ORM with PostgreSQL
- ✅ Full CRUD for orders, shifts, payments
- ✅ Cash drawer management
- ✅ Menu and category management
- ✅ Table management

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL="postgresql://olmosq:olmosq@localhost:5432/olmosq?schema=public"
JWT_SECRET="your-secret-key-change-in-production-min-32-chars"
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS="http://localhost:8081,http://10.0.2.2:8081"
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Run the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/logout` - Logout (token invalidation)
- `GET /api/auth/me` - Get current user info

### Orders
- `GET /api/orders` - Get all orders for current shift
- `GET /api/orders/:id` - Get single order
- `PATCH /api/orders/:id/status` - Update order status
- `POST /api/orders/:id/payment` - Process payment
- `POST /api/orders/:id/retry-receipt` - Retry failed Loyverse sync

### Shifts
- `GET /api/shifts/current` - Get current open shift
- `POST /api/shifts/open` - Open a new shift
- `POST /api/shifts/close` - Close current shift
- `POST /api/shifts/cash-movements` - Create cash in/out movement
- `GET /api/shifts/history` - Get shift history
- `GET /api/shifts/:id` - Get single shift

### Payment Types
- `GET /api/payment-types` - Get all active payment types

### Tables
- `GET /api/tables` - Get all tables
- `POST /api/tables/generate` - Generate QR code tables

### Categories
- `GET /api/categories` - Get all categories with items
- `PATCH /api/categories/:id` - Update category settings
- `POST /api/categories/:id/move` - Reorder categories

### Loyverse Integration
- `POST /api/loyverse/sync-menu` - Sync menu from Loyverse (TODO)
- `POST /api/loyverse/sync-payments` - Sync payment types (TODO)
- `POST /api/loyverse/reset-menu` - Reset menu data (dev only)
- `POST /api/loyverse/reset-payments` - Reset payments (dev only)

## Authentication

All endpoints except `/api/auth/login` require Bearer token authentication:

```
Authorization: Bearer <your-jwt-token>
```

Example login:
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"yourpassword"}'
```

Example authenticated request:
```bash
curl http://localhost:3001/api/orders \
  -H "Authorization: Bearer <token>"
```

## Testing

Health check:
```bash
curl http://localhost:3001/health
```

## Project Structure

```
omc-backend/
├── src/
│   ├── config/
│   │   └── database.ts         # Prisma client setup
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT authentication
│   │   └── error.middleware.ts # Error handling
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── orders.routes.ts
│   │   ├── shifts.routes.ts
│   │   ├── payment-types.routes.ts
│   │   ├── tables.routes.ts
│   │   ├── categories.routes.ts
│   │   └── loyverse.routes.ts
│   ├── utils/
│   │   ├── jwt.ts              # JWT signing/verification
│   │   └── password.ts         # Password hashing
│   └── index.ts                # Express server entry point
├── prisma/
│   └── schema.prisma           # Database schema
├── package.json
├── tsconfig.json
└── .env
```

## Database

This backend uses the same PostgreSQL database as `olmosq-qr`. Make sure the database is running:

```bash
# If using Docker
docker-compose up -d postgres
```

## Development Notes

- The backend runs on port 3001 by default (olmosq-qr uses 3000)
- Uses the same database schema as olmosq-qr
- JWT tokens are compatible with olmosq-qr if using the same secret
- Loyverse integration endpoints are placeholders (marked as TODO)

## Mobile App Integration

Update your React Native app's API configuration:

```typescript
// omc/src/api/config.ts
const API_BASE_URL = __DEV__ 
  ? 'http://10.0.2.2:3001/api'  // Android emulator
  : 'https://your-production-url.com/api';
```

## License

ISC
