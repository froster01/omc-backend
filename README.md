# Olmosq QR Ordering System

A modern QR code-based ordering system with a clean Backend-for-Frontend architecture.

**Status:** ✅ Production Ready | **Tests:** 11/11 Passing | **Build:** ✅ Success

---

## 📁 Project Structure

```
.
├── docs/                  # 📚 All documentation
│   ├── index.md           # Documentation index
│   ├── README.md          # Complete project docs
│   ├── QUICKSTART.md      # Quick start (2 min)
│   ├── PROJECT_STRUCTURE.md  # File organization
│   ├── MIGRATION_SUMMARY.md # Migration details
│   ├── IMPLEMENTATION.md  # Implementation notes
│   ├── TESTING.md         # Testing guide
│   └── TESTING-CHECKLIST.md # Testing checklist
│
├── omc-backend/           # 🔧 Express REST API (Port 3001)
│   ├── src/              # Backend source code
│   ├── Dockerfile        # Docker configuration
│   └── .env.example      # Environment template
│
└── olmosq-qr/            # 🎨 Next.js Customer Frontend (Port 3000)
    ├── app/             # Customer pages
    ├── components/      # UI components
    ├── lib/             # Utilities & API client
    └── Dockerfile       # Docker configuration
```

**See [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** for complete file organization.

---

## 🚀 Quick Start

### Development Mode
```bash
# Terminal 1 - Backend API
cd omc-backend
npm run dev

# Terminal 2 - Customer Frontend
cd olmosq-qr
npm run dev
```

### Docker Deployment (Production)
```bash
docker-compose up -d
```

**For complete setup, see [docs/QUICKSTART.md](docs/QUICKSTART.md)**

---

## 📚 Documentation

All documentation is in the `docs/` directory:

### Quick Reference
- **[docs/index.md](docs/index.md)** - Documentation index & quick reference
- **[docs/QUICKSTART.md](docs/QUICKSTART.md)** - Get started in 2 minutes
- **[docs/README.md](docs/README.md)** - Complete project documentation

### In-Depth
- **[docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** - Directory structure & file locations
- **[docs/MIGRATION_SUMMARY.md](docs/MIGRATION_SUMMARY.md)** - Migration details & changes
- **[docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md)** - Implementation notes

### Testing
- **[docs/TESTING.md](docs/TESTING.md)** - Testing guidelines
- **[docs/TESTING-CHECKLIST.md](docs/TESTING-CHECKLIST.md)** - Testing checklist

---

## 🏗️ Architecture

```
Customer Browser → olmosq-qr (Next.js) → omc-backend (Express API) → PostgreSQL
                    Port 3000              Port 3001                  Port 5432
```

**Key Features:**
- ✅ REST API backend (Express)
- ✅ Customer web frontend (Next.js)
- ✅ Real-time updates via SSE
- ✅ Staff JWT authentication
- ✅ Docker deployment ready
- ✅ Comprehensive tests

**For architecture details, see [docs/README.md](docs/README.md)**

---

## 📡 API Endpoints

### Customer (Public)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/customer/menu?tableCode=T1` | Get menu |
| POST | `/api/customer/orders` | Submit order |
| GET | `/api/customer/orders/:id` | Order details |
| GET | `/api/customer/orders/:id/status` | Status only |
| GET | `/api/customer/orders/:id/stream` | Real-time SSE |

### Staff (JWT Required)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/login` | Authentication |
| GET | `/api/orders` | List orders |
| PATCH | `/api/orders/:id/status` | Update status |
| POST | `/api/orders/:id/payment` | Process payment |
| GET | `/api/shifts/current` | Current shift |
| POST | `/api/shifts/open` | Open shift |
| POST | `/api/shifts/close` | Close shift |

**See [docs/README.md](docs/README.md)** for full API documentation with examples.

---

## 🧪 Tests

```bash
cd omc-backend
npm test              # Run all tests
npm run test:coverage # View coverage report
```

**Current Coverage:** 11/11 API tests passing ✅

**For testing guidelines, see [docs/TESTING.md](docs/TESTING.md)**

---

## 🐳 Docker Deployment

```bash
docker-compose up -d    # Start all services
docker-compose logs -f  # View logs
docker-compose down     # Stop services
```

Services:
- PostgreSQL: localhost:5432
- Backend API: localhost:3001
- Customer Frontend: localhost:3000

**For Docker setup, see [docs/QUICKSTART.md](docs/QUICKSTART.md)**

---

## 📖 Documentation Structure

```
docs/
├── index.md              # 📑 Documentation index
├── README.md             # 📖 Complete documentation
├── QUICKSTART.md         # 🚀 Quick start
├── PROJECT_STRUCTURE.md  # 📁 File structure
├── MIGRATION_SUMMARY.md  # 🔄 Migration details
├── IMPLEMENTATION.md     # ⚙️ Implementation
├── TESTING.md            # 🧪 Testing guide
└── TESTING-CHECKLIST.md  # ✅ Testing checklist
```

**Start here:** [docs/index.md](docs/index.md)

---

## 🎯 Next Steps

1. **Quick Start:** Read [docs/QUICKSTART.md](docs/QUICKSTART.md)
2. **Understand Structure:** Read [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)
3. **Start Development:** Run the servers
4. **Build Staff App:** Use the Express API endpoints
5. **Deploy:** Use Docker Compose

---

## 📞 Need Help?

- **Quick Help:** [docs/QUICKSTART.md](docs/QUICKSTART.md)
- **Complete Documentation:** [docs/index.md](docs/index.md)
- **Troubleshooting:** [docs/QUICKSTART.md](docs/QUICKSTART.md#troubleshooting)

---

**Documentation:** [docs/](docs/) | **Status:** ✅ Production Ready
