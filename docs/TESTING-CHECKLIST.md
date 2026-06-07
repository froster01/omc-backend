# Manual Testing Checklist for omc-backend Migration

## Prerequisites
- [ ] PostgreSQL database is running and accessible
- [ ] `.env` file is configured with:
  - `DATABASE_URL`
  - `LOYVERSE_ACCESS_TOKEN`
  - `LOYVERSE_STORE_ID`
  - `BASE_URL`
  - `JWT_SECRET`
- [ ] Database migrations are up to date: `npx prisma migrate deploy`
- [ ] Backend is running: `npm run dev`

---

## 1. Server Startup
- [ ] Server starts without errors
- [ ] Health check responds: `curl http://localhost:3001/health`
- [ ] Expected response: `{"status":"ok","timestamp":"...","service":"omc-backend"}`

---

## 2. Authentication
- [ ] Register a staff user: `POST /api/auth/register`
- [ ] Login returns JWT token: `POST /api/auth/login`
- [ ] Protected endpoints reject requests without token (401)
- [ ] Protected endpoints accept requests with valid token

---

## 3. Loyverse Integration
### Menu Sync
- [ ] Sync menu from Loyverse: `POST /api/loyverse/sync-menu`
- [ ] Verify categories are created in database
- [ ] Verify items are created with correct data
- [ ] Verify variants are linked to items
- [ ] Verify modifiers are linked to items

### Payment Types Sync
- [ ] Sync payment types: `POST /api/loyverse/sync-payments`
- [ ] Verify payment types are created
- [ ] Verify `type` field is mapped correctly (CASH, CARD, etc.)
- [ ] Get payment types: `GET /api/payment-types`

---

## 4. QR Code Generation
### Single QR Code
- [ ] Generate table: `POST /api/tables/generate` with `{ tableCode: "T01", tableName: "Table 1" }`
- [ ] Get QR code: `GET /api/tables/T01/qr`
- [ ] Verify response is a PNG image
- [ ] Verify QR code contains logo and branding
- [ ] Scan QR code and verify it contains correct URL

### Bulk QR Codes
- [ ] Generate multiple tables
- [ ] Get all QR codes: `GET /api/tables/qr/bulk`
- [ ] Verify response is a ZIP file
- [ ] Extract ZIP and verify individual PNG files
- [ ] Verify each PNG is correctly named (e.g., `T01.png`)

---

## 5. Shift Management
### Open Shift
- [ ] Open shift: `POST /api/shifts/open` with `{ startingCash: 100 }`
- [ ] Verify shift is created with:
  - `status: "OPEN"`
  - `shiftNumber` increments correctly
  - `startingCash` is set
  - `nextOrderNumber: 1`
- [ ] Get current shift: `GET /api/shifts/current`
- [ ] Verify cannot open second shift (error returned)

### Cash Movements
- [ ] Create CASH_IN: `POST /api/shifts/cash-movements` with `{ type: "CASH_IN", amount: 50, note: "..." }`
- [ ] Create CASH_OUT: `POST /api/shifts/cash-movements` with `{ type: "CASH_OUT", amount: 20, note: "..." }`
- [ ] Verify movements are tracked

### Close Shift
- [ ] Close shift with pending orders (should fail)
- [ ] Complete all orders (mark DONE or CANCELLED)
- [ ] Close shift: `POST /api/shifts/close` with `{ actualCash: 150, note: "..." }`
- [ ] Verify shift is closed with:
  - `status: "CLOSED"`
  - `actualCash` is set
  - `cashVariance` is calculated correctly
- [ ] Verify expected cash calculation:
  - `expectedCash = startingCash + cashSales + cashIn - cashOut`
  - `cashVariance = actualCash - expectedCash`

### Shift History
- [ ] Get shift history: `GET /api/shifts/history`
- [ ] Verify closed shifts are returned
- [ ] Get specific shift: `GET /api/shifts/:id`

---

## 6. Order Management
### List Orders
- [ ] Get orders for current shift: `GET /api/orders`
- [ ] Verify returns empty array when no shift
- [ ] Verify returns orders when shift is open

### Get Single Order
- [ ] Get order by ID: `GET /api/orders/:id`
- [ ] Verify includes items, modifiers, table, payment type
- [ ] Verify 404 for non-existent order

### Update Order Status
- [ ] Update status: `PATCH /api/orders/:id/status` with `{ status: "PREPARING" }`
- [ ] Verify status changes
- [ ] Verify cannot update order from closed shift (error)
- [ ] Verify invalid status rejected (error)

### Process Payment
- [ ] Process cash payment: `POST /api/orders/:id/payment` with:
  ```json
  { "paymentTypeId": "...", "cashReceived": 50 }
  ```
- [ ] Verify order status becomes `PAID_SYNCING`
- [ ] Verify cash change is calculated correctly
- [ ] Verify insufficient cash rejected (error)
- [ ] Verify missing cashReceived for CASH type rejected (error)
- [ ] Process non-cash payment (card):
  ```json
  { "paymentTypeId": "..." }
  ```
- [ ] Verify cashReceived and cashChange are null

### Retry Failed Receipt Sync
- [ ] Create order with `PAID_SYNC_FAILED` status
- [ ] Retry sync: `POST /api/orders/:id/retry-receipt`
- [ ] Verify status changes to `PAID_SYNCING`
- [ ] Verify sync error is cleared

---

## 7. Real-Time Updates (SSE)
### Connection
- [ ] Connect to SSE endpoint: `GET /api/orders/stream`
- [ ] Verify connection established (200 status)
- [ ] Verify `Content-Type: text/event-stream`
- [ ] Verify initial `connected` message received
- [ ] Verify initial orders snapshot received

### Updates
- [ ] Create/update order in another client
- [ ] Verify SSE client receives `order-update` event
- [ ] Verify event contains updated order data
- [ ] Verify timestamp is included

### Heartbeat
- [ ] Keep connection open for 30+ seconds
- [ ] Verify heartbeat messages received (every 30s)
- [ ] Verify connection stays alive

### Disconnect
- [ ] Close client connection
- [ ] Verify server removes client from active connections
- [ ] Verify no errors in server logs

---

## 8. Service Layer Integration
### Payment Services
- [ ] Cash validation works correctly in payment flow
- [ ] Cash drawer calculations are accurate
- [ ] Receipt formatting is correct

### Order Services
- [ ] Order status transitions follow rules
- [ ] Order serialization includes all required fields
- [ ] Customer tracking state is correct

### Shift Services
- [ ] Shift numbering increments correctly
- [ ] Shift validation prevents invalid operations
- [ ] Shift reports calculate totals accurately

---

## 9. Error Handling
- [ ] Invalid JSON request returns 400
- [ ] Missing auth token returns 401
- [ ] Invalid auth token returns 401
- [ ] Not found resources return 404
- [ ] Database errors return 500 with safe message
- [ ] Validation errors return clear error messages

---

## 10. Performance & Stability
- [ ] Server handles multiple concurrent requests
- [ ] SSE supports multiple connected clients
- [ ] No memory leaks over extended operation
- [ ] Response times are acceptable (<200ms for simple queries)

---

## Unit Tests (Automated)
All unit tests pass:
- [x] Payment services: 14 tests ✓
- [x] Order services: 14 tests ✓
- [x] Shift services: 14 tests ✓
- [x] **Total: 42 tests, 0 failures** ✓

Run all tests: `npx tsx --test 'src/services/**/*.test.ts'`

---

## Migration Verification
- [ ] All staff functions work in omc-backend
- [ ] React Native app connects successfully
- [ ] Data flows correctly between app and backend
- [ ] No regressions from olmosq-qr implementation
- [ ] Performance is acceptable for production use

---

## Notes
- Test with real Loyverse test store to verify API integration
- Test QR codes by scanning with actual mobile devices
- Monitor server logs during testing for warnings/errors
- Document any issues found for resolution
