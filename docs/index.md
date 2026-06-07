# 📚 Documentation Index

Complete documentation for the Olmosq QR Ordering System.

## 🚀 Getting Started

### For New Developers
1. **[QUICKSTART.md](QUICKSTART.md)** - Get up and running in 2 minutes
   - Development setup
   - Docker deployment
   - Basic troubleshooting

2. **[README.md](README.md)** - Complete project overview
   - Architecture diagram
   - Component descriptions
   - API endpoint reference

### Understanding the Project

3. **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Directory structure
   - File organization
   - Component locations
   - Key file purposes

4. **[MIGRATION_SUMMARY.md](MIGRATION_SUMMARY.md)** - What changed and why
   - Before/After comparison
   - Migration details
   - Success criteria

### Development & Testing

5. **[TESTING.md](TESTING.md)** - Testing guidelines
   - How to run tests
   - Writing new tests
   - CI/CD integration

6. **[TESTING-CHECKLIST.md](TESTING-CHECKLIST.md)** - Testing checklist
   - Feature validation
   - API testing
   - E2E testing

### Technical Details

7. **[IMPLEMENTATION.md](IMPLEMENTATION.md)** - Implementation details
   - Technical decisions
   - Code organization
   - Best practices

---

## 📖 Recommended Reading Order

**Quick Start Path (30 min):**
1. QUICKSTART.md (5 min)
2. README.md - Architecture section (10 min)
3. PROJECT_STRUCTURE.md - File locations (5 min)
4. TESTING.md - Running tests (5 min)
5. Start coding! (5 min)

**Deep Dive Path (2 hours):**
1. README.md - Complete read (30 min)
2. PROJECT_STRUCTURE.md - Understand structure (10 min)
3. MIGRATION_SUMMARY.md - Understand changes (20 min)
4. IMPLEMENTATION.md - Technical details (30 min)
5. TESTING-CHECKLIST.md - How to verify (20 min)
6. QUICKSTART.md - Practice setup (10 min)

---

## 🔍 Quick Reference

### Project URLs
- **Customer App:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **API Health:** http://localhost:3001/health
- **Database:** localhost:5432

### Key Commands
```bash
# Backend
cd omc-backend
npm run dev          # Start dev server
npm run build        # Build for production
npm test            # Run tests

# Frontend
cd olmosq-qr
npm run dev          # Start dev server
npm run build        # Build for production

# Docker
docker-compose up -d   # Start all services
docker-compose down    # Stop all services
docker-compose logs -f # View logs
```

### File Locations
- **API Routes:** `omc-backend/src/routes/`
- **API Services:** `omc-backend/src/services/`
- **Customer Pages:** `olmosq-qr/app/(customer)/`
- **API Client:** `olmosq-qr/lib/api/client.ts`
- **Tests:** `omc-backend/src/__tests__/`
- **Documentation:** `docs/`

---

## 🎯 Common Tasks

### Add New API Endpoint
1. Create service in `omc-backend/src/services/`
2. Add route in `omc-backend/src/routes/`
3. Add tests in `omc-backend/src/__tests__/`
4. Update API client in `olmosq-qr/lib/api/`

### Deploy to Production
1. See QUICKSTART.md - Docker Deployment section
2. Set environment variables
3. Run `docker-compose up -d`
4. Monitor with `docker-compose logs -f`

### Debug Issues
1. Check QUICKSTART.md - Troubleshooting section
2. Review logs: `docker-compose logs api`
3. Run tests: `cd omc-backend && npm test`
4. Check environment variables

---

## 📞 Support

- **Quick Help:** See QUICKSTART.md
- **Architecture:** See README.md & PROJECT_STRUCTURE.md
- **Migration Questions:** See MIGRATION_SUMMARY.md
- **Testing:** See TESTING.md & TESTING-CHECKLIST.md
- **Technical Details:** See IMPLEMENTATION.md

---

**Last Updated:** June 7, 2026  
**Status:** ✅ Complete  
**Version:** 1.0.0
