#!/bin/bash

# Fix PostgreSQL permissions for omc-backend
echo "🔧 Fixing PostgreSQL permissions..."

sudo -u postgres psql << 'EOF'
-- Grant CREATEDB permission to olmosq user
ALTER USER olmosq CREATEDB;

-- Verify the user has the right permissions
\du olmosq
EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Permissions updated successfully!"
    echo "User 'olmosq' can now create databases for Prisma migrations."
    echo ""
    echo "🔄 Now run Prisma migrations:"
    echo "   cd ~/Desktop/project/omc-backend"
    echo "   npx prisma migrate dev --name init"
else
    echo "❌ Permission update failed."
fi
