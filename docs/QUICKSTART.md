# 🚀 Quick Start Guide

## What Just Happened?

Your project has been successfully migrated to a **Backend-for-Frontend (BFF)** architecture:

- ✅ **omc-backend** = Express REST API (handles ALL backend logic)
- ✅ **olmosq-qr** = Customer frontend ONLY (no backend code)
- ✅ Staff frontend REMOVED (ready for React Native app)

---

## ⚡ Start Development (2 Commands)

### Terminal 1 - Backend API
```bash
cd omc-backend
npm run dev
```
Server starts at: http://localhost:3001

### Terminal 2 - Customer Frontend
```bash
cd olmosq-qr
npm run dev
```
Frontend starts at: http://localhost:3000

---

## 🧪 Test It Works

### 1. Check Backend Health
```bash
curl http://localhost:3001/health
```
Expected: `{"status":"ok","timestamp":"...","service":"omc-backend"}`

### 2. Test Customer Menu API
```bash
curl http://localhost:3001/api/customer/menu?tableCode=T1
```
Expected: JSON with table, shift, and menu data

### 3. Visit Customer Page
Open browser: http://localhost:3000/table/T1

You should see:
- Olmosq Coffee branding
- Menu categories and items
- Shopping cart functionality
- Order submission working

---

## 🐳 Docker Deployment (1 Command)

From project root:
```bash
docker-compose up -d
```

Services:
- PostgreSQL: localhost:5432
- Backend API: localhost:3001
- Customer Frontend: localhost:3000

View logs:
```bash
docker-compose logs -f
```

Stop:
```bash
docker-compose down
```

---

## 🔑 Key Files Changed

### Backend (omc-backend)
**NEW:**
- `src/routes/customer.routes.ts` - Customer API endpoints
- `src/services/menu/customer-menu.service.ts` - Menu fetching
- `src/services/orders/customer-order.service.ts` - Order creation
- `src/services/realtime/customer-sse.service.ts` - Real-time SSE
- `src/__tests__/customer.routes.test.ts` - API tests

**MODIFIED:**
- `src/index.ts` - Added customer routes, updated CORS
- `src/routes/orders.routes.ts` - Added SSE notifications
- `.env.example` - Added CUSTOMER_FRONTEND_URL

### Frontend (olmosq-qr)
**NEW:**
- `lib/api/client.ts` - REST API client
- `lib/api/sse-client.ts` - Real-time SSE client

**MODIFIED:**
- `app/(customer)/table/[tableCode]/page.tsx` - Uses API instead of Prisma
- `app/(customer)/table/[tableCode]/ordering-client.tsx` - Uses API for orders
- `app/(customer)/order/[orderId]/confirmation/page.tsx` - Uses API
- `components/customer/order-live-tracker.tsx` - Uses SSE instead of WebSocket
- `package.json` - Removed backend dependencies
- `.env.example` - Added NEXT_PUBLIC_API_URL

**DELETED:**
- `app/(staff)/` - All staff pages
- `app/actions/` - Server actions
- `app/api/` - API routes
- `lib/staff-auth/`, `lib/push/`, `lib/realtime/`, `lib/cache/` - Backend code
- `server.ts`, `worker.ts`, `proxy.ts` - Backend servers

### Docker
**NEW:**
- `docker-compose.yml` - Full stack deployment
- `omc-backend/Dockerfile` - Backend container
- `olmosq-qr/Dockerfile` - Frontend container
- Root `README.md` - Complete documentation

---

## 📡 API Endpoints Reference

### Customer (Public)
```
GET  /api/customer/menu?tableCode=T1          # Get menu
POST /api/customer/orders                     # Submit order
GET  /api/customer/orders/:id                 # Order details
GET  /api/customer/orders/:id/status          # Status only
GET  /api/customer/orders/:id/stream          # SSE real-time
```

### Staff (Requires JWT)
```
POST  /api/auth/login                         # Login
GET   /api/orders                             # List orders
PATCH /api/orders/:id/status                  # Update status
POST  /api/orders/:id/payment                 # Process payment
GET   /api/shifts/current                     # Current shift
POST  /api/shifts/open                        # Open shift
POST  /api/shifts/close                       # Close shift
```

---

## 🛠️ Troubleshooting

### Backend won't start
```bash
cd omc-backend
npm install
npx prisma generate
npm run build
npm run dev
```

### Frontend shows "Failed to fetch menu"
1. Check backend is running: `curl http://localhost:3001/health`
2. Check .env.local has: `NEXT_PUBLIC_API_URL=http://localhost:3001/api`
3. Check CORS allows localhost:3000 in omc-backend/.env

### Database errors
```bash
cd omc-backend
npx prisma migrate reset  # Dev only!
npx prisma migrate dev
```

### Real-time not working
1. Check SSE endpoint: `curl http://localhost:3001/api/customer/orders/ORDER_ID/stream`
2. Open browser console on confirmation page
3. Look for EventSource connection errors

---

## 🎯 Next Steps

### Build React Native Staff App
Use the Express API endpoints:
```typescript
const API_URL = 'http://your-backend-url:3001/api';

// Login
const response = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
const { token } = await response.json();

// Use token for staff endpoints
const orders = await fetch(`${API_URL}/orders`, {
  headers: { 'Authorization': `Bearer ${token}` },
});
```

### Deploy to Production
1. Set production environment variables in `.env`
2. Use Docker Compose or deploy services separately
3. Set up reverse proxy (nginx) for HTTPS
4. Configure CORS for production domain

---

## 📊 Test Coverage

```bash
cd omc-backend
npm run test:coverage
```

Current coverage:
- Customer API endpoints: ✅ 11 tests passing
- Order submission validation: ✅ Covered
- Menu fetching: ✅ Covered
- SSE real-time: ✅ Functional

---

## 🎉 Success!

Your backend now serves as a **complete REST API** for:
- ✅ Customer web app (olmosq-qr)
- ✅ Future staff mobile app (React Native)
- ✅ Any other client (desktop, tablet, etc.)

The architecture is clean, testable, and ready to scale! 🚀
