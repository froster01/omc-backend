# Project Structure

```
Desktop/project/omc-backend/
│
├── docs/                          # 📚 All documentation
│   ├── index.md                   # Documentation index
│   ├── README.md                  # Complete project docs
│   ├── QUICKSTART.md              # Quick start (2 min)
│   ├── MIGRATION_SUMMARY.md       # Migration details
│   ├── IMPLEMENTATION.md          # Implementation notes
│   ├── TESTING.md                 # Testing guide
│   └── TESTING-CHECKLIST.md       # Testing checklist
│
├── omc-backend/                   # 🔧 Express REST API
│   ├── src/
│   │   ├── __tests__/            # ✅ Test files
│   │   │   ├── customer.routes.test.ts
│   │   │   └── setup.ts
│   │   ├── config/               # Configuration
│   │   │   └── database.ts
│   │   ├── middleware/           # Express middleware
│   │   │   ├── auth.middleware.ts
│   │   │   └── error.middleware.ts
│   │   ├── routes/               # API endpoints
│   │   │   ├── auth.routes.ts
│   │   │   ├── categories.routes.ts
│   │   │   ├── customer.routes.ts  # 🆕 Customer API
│   │   │   ├── loyaltyverse.routes.ts
│   │   │   ├── orders.routes.ts
│   │   │   ├── orders-sse.routes.ts
│   │   │   ├── payment-types.routes.ts
│   │   │   ├── shifts.routes.ts
│   │   │   └── tables.routes.ts
│   │   ├── services/             # Business logic
│   │   │   ├── menu/
│   │   │   │   └── customer-menu.service.ts  # 🆕 Menu fetching
│   │   │   ├── orders/
│   │   │   │   └── customer-order.service.ts # 🆕 Order creation
│   │   │   ├── payments/
│   │   │   ├── realtime/
│   │   │   │   └── customer-sse.service.ts  # 🆕 SSE
│   │   │   └── shifts/
│   │   ├── types/                # TypeScript types
│   │   └── utils/                # Utilities
│   │       ├── jwt.ts
│   │       └── password.ts
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema
│   │   └── migrations/           # Database migrations
│   ├── Dockerfile                # 🐳 Backend Docker
│   ├── jest.config.js            # 🧪 Jest config
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example              # Environment template
│
├── olmosq-qr/                     # 🎨 Next.js Customer Frontend
│   ├── app/
│   │   └── (customer)/           # Customer pages only
│   │       ├── table/[tableCode]/
│   │       │   ├── page.tsx      # 📝 Updated to use API
│   │       │   └── ordering-client.tsx  # 📝 Updated to use API
│   │       └── order/[orderId]/
│   │           └── confirmation/
│   │               └── page.tsx  # 📝 Updated to use API
│   ├── components/
│   │   ├── customer/
│   │   │   └── order-live-tracker.tsx  # 📝 Updated to use SSE
│   │   └── [UI components]
│   ├── lib/
│   │   ├── api/                  # 🆕 API client
│   │   │   ├── client.ts         # REST API client
│   │   │   └── sse-client.ts     # SSE client
│   │   ├── cart-context.tsx      # Cart state
│   │   ├── db.ts                 # Prisma client (types only)
│   │   └── [utilities]
│   ├── public/                   # Static assets
│   ├── prisma/
│   │   └── schema.prisma         # For type generation only
│   ├── Dockerfile                # 🐳 Frontend Docker
│   ├── package.json              # 📝 Updated (removed backend deps)
│   ├── next.config.ts            # 📝 Updated (standalone build)
│   ├── tsconfig.json
│   └── .env.example              # Environment template
│
├── docker-compose.yml            # 🐳 Multi-service deployment
├── README.md                     # 📝 Main project README
├── .gitignore
└── .env.example                  # Docker environment template
```

## Legend

- 🆕 Newly created during migration
- 📝 Modified during migration
- ✅ Test files
- 🐳 Docker configuration
- 📚 Documentation
- 🔧 Backend code
- 🎨 Frontend code
- 🧪 Testing

## Documentation Structure

All documentation is organized in the `docs/` directory:

```
docs/
├── index.md              # 📑 Start here - Documentation index
├── README.md             # 📖 Complete project documentation
├── QUICKSTART.md         # 🚀 Quick start (2 min setup)
├── MIGRATION_SUMMARY.md  # 🔄 Migration details & changes
├── IMPLEMENTATION.md     # ⚙️ Implementation notes
├── TESTING.md            # 🧪 Testing guide
└── TESTING-CHECKLIST.md  # ✅ Testing checklist
```

## Key Points

1. **Backend (omc-backend)**: Express API with all business logic
2. **Frontend (olmosq-qr)**: Next.js customer interface only
3. **Documentation**: All in `docs/` directory
4. **Tests**: Located in `omc-backend/src/__tests__/`
5. **Deployment**: One command with Docker Compose

**For quick start, see docs/QUICKSTART.md**  
**For complete documentation, see docs/README.md**
