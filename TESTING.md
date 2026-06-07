# API Testing Guide

## Quick Test

Start the server:
```bash
npm run dev
```

In another terminal, run the test script:
```bash
./test-api.sh
```

## Manual Testing with curl

### 1. Health Check
```bash
curl http://localhost:3001/health
```

### 2. Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"yourpassword"}'
```

Save the token from the response.

### 3. Get Current User
```bash
curl http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Get Current Shift
```bash
curl http://localhost:3001/api/shifts/current \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Open a New Shift
```bash
curl -X POST http://localhost:3001/api/shifts/open \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"startingCash": 100000}'
```

### 6. Get Orders
```bash
curl http://localhost:3001/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 7. Update Order Status
```bash
curl -X PATCH http://localhost:3001/api/orders/ORDER_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"status": "ACCEPTED"}'
```

### 8. Process Payment
```bash
curl -X POST http://localhost:3001/api/orders/ORDER_ID/payment \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"paymentTypeId": "PAYMENT_TYPE_ID", "cashReceived": 50000}'
```

### 9. Get Tables
```bash
curl http://localhost:3001/api/tables \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 10. Get Categories
```bash
curl http://localhost:3001/api/categories \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Testing with Postman

1. Import the following as a Postman collection
2. Set base URL: `http://localhost:3001`
3. Add environment variable `token` after login
4. Use `{{token}}` in Authorization header

## React Native App Integration

Update your mobile app configuration:

```typescript
// omc/src/api/config.ts
export const API_CONFIG = {
  baseURL: __DEV__ 
    ? 'http://10.0.2.2:3001/api'  // Android emulator
    : 'https://api.yourproduction.com/api',
  timeout: 10000,
};
```

## Common Issues

### Port already in use
```bash
# Find process on port 3001
lsof -ti:3001 | xargs kill -9
```

### Database connection failed
Make sure PostgreSQL is running and DATABASE_URL in .env is correct.

### JWT verification failed
Make sure JWT_SECRET in .env matches the one used to create tokens.
