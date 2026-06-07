#!/bin/bash

# Test script for omc-backend API

BASE_URL="http://localhost:3001"
API_URL="${BASE_URL}/api"

echo "🧪 Testing OMC Backend API"
echo "================================"

# Test 1: Health Check
echo ""
echo "✓ Testing health check..."
curl -s "${BASE_URL}/health"
echo ""

# Test 2: Login (you'll need to update with actual credentials)
echo ""
echo "✓ Testing login..."
TOKEN=$(curl -s -X POST "${API_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}' \
  | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -n "$TOKEN" ]; then
  echo "✅ Login successful! Token: ${TOKEN:0:20}..."
else
  echo "❌ Login failed. Make sure you have a staff user in the database."
  echo "   You can create one using the olmosq-qr interface first."
  exit 1
fi

# Test 3: Get current user
echo ""
echo "✓ Testing /api/auth/me..."
curl -s "${API_URL}/auth/me" \
  -H "Authorization: Bearer ${TOKEN}"
echo ""

# Test 4: Get current shift
echo ""
echo "✓ Testing /api/shifts/current..."
curl -s "${API_URL}/shifts/current" \
  -H "Authorization: Bearer ${TOKEN}"
echo ""

# Test 5: Get orders
echo ""
echo "✓ Testing /api/orders..."
curl -s "${API_URL}/orders" \
  -H "Authorization: Bearer ${TOKEN}"
echo ""

# Test 6: Get payment types
echo ""
echo "✓ Testing /api/payment-types..."
curl -s "${API_URL}/payment-types" \
  -H "Authorization: Bearer ${TOKEN}"
echo ""

# Test 7: Get tables
echo ""
echo "✓ Testing /api/tables..."
curl -s "${API_URL}/tables" \
  -H "Authorization: Bearer ${TOKEN}"
echo ""

# Test 8: Get categories
echo ""
echo "✓ Testing /api/categories..."
curl -s "${API_URL}/categories" \
  -H "Authorization: Bearer ${TOKEN}"
echo ""

echo ""
echo "================================"
echo "✅ All tests completed!"
