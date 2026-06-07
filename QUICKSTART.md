# 🚀 Quick Start Guide

## Get Started in 3 Steps

### Step 1: Install & Configure (2 minutes)

```bash
cd /home/ferostzz/Desktop/project/omc-backend

# Install dependencies (if not already done)
npm install

# Copy and edit environment file
cp .env.example .env
nano .env  # Update JWT_SECRET and DATABASE_URL if needed
```

### Step 2: Generate Database Client (30 seconds)

```bash
# Generate Prisma client
npx prisma generate
```

### Step 3: Start the Server (10 seconds)

```bash
# Start in development mode
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3001
📊 Health check: http://localhost:3001/health
🔐 API base URL: http://localhost:3001/api
```

---

## Test It Works

Open a new terminal and run:

```bash
# Test health check
curl http://localhost:3001/health

# Should return: {"status":"ok","timestamp":"...","service":"omc-backend"}
```

---

## Login & Get Token

```bash
# Login (replace with your actual credentials)
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"yourpassword"}'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "username": "admin",
    "displayName": null
  }
}
```

Copy the token value.

---

## Make Authenticated Request

```bash
# Get current shift (replace YOUR_TOKEN with actual token)
curl http://localhost:3001/api/shifts/current \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Connect Your Mobile App

Edit your React Native app configuration:

```typescript
// omc/src/api/config.ts or similar
const API_BASE_URL = __DEV__ 
  ? 'http://10.0.2.2:3001/api'     // Android emulator
  : 'http://localhost:3001/api';   // iOS simulator
```

That's it! Your mobile app can now communicate with the backend.

---

## Common Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run test script
./test-api.sh

# Generate Prisma client after schema changes
npx prisma generate

# View database in Prisma Studio
npx prisma studio
```

---

## Troubleshooting

### Port 3001 already in use?
```bash
# Find and kill process
lsof -ti:3001 | xargs kill -9
```

### Database connection error?
Make sure PostgreSQL is running and DATABASE_URL in .env is correct.

### Login fails?
Make sure you have a staff user in the database. You can create one via the olmosq-qr web interface first.

---

## What's Next?

1. ✅ Backend is running
2. ✅ API endpoints are ready
3. 📱 Connect your React Native app
4. 🧪 Test the integration
5. 🚀 Deploy to production

For detailed API documentation, see `README.md` and `TESTING.md`.

**Happy coding! 🎉**
