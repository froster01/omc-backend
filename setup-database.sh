#!/bin/bash

# Setup PostgreSQL database for omc-backend
echo "🔧 Setting up PostgreSQL database for omc-backend..."

# Create database and user
sudo -u postgres psql << EOF
-- Drop existing if needed (optional - uncomment if you want fresh start)
-- DROP DATABASE IF EXISTS olmosq;
-- DROP USER IF EXISTS olmosq;

-- Create user
CREATE USER olmosq WITH PASSWORD 'olmosq';

-- Create database
CREATE DATABASE olmosq OWNER olmosq;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE olmosq TO olmosq;

-- Connect to the database and grant schema privileges
\c olmosq
GRANT ALL ON SCHEMA public TO olmosq;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO olmosq;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO olmosq;

\q
EOF

if [ $? -eq 0 ]; then
    echo "✅ Database created successfully!"
    echo ""
    echo "📊 Database Info:"
    echo "   Database: olmosq"
    echo "   User: olmosq"
    echo "   Password: olmosq"
    echo "   Host: localhost"
    echo "   Port: 5432"
    echo ""
    echo "🔄 Running Prisma migrations..."
    cd /home/ferostzz/Desktop/project/omc-backend
    npx prisma migrate dev --name init
    
    echo ""
    echo "✅ Setup complete! You can now start the backend with: npm run dev"
else
    echo "❌ Database setup failed. Please check the error messages above."
fi
