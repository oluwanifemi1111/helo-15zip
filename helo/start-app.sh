#!/bin/bash
set -e

echo "Starting AfroConnect App..."
echo "================================"

# Ensure we are in the helo directory
cd "$(dirname "$0")"

# Set the Replit domain for mobile apps to use
export EXPO_PUBLIC_REPLIT_DOMAIN="${REPLIT_DEV_DOMAIN}"
export EXPO_PUBLIC_API_URL="https://${REPLIT_DEV_DOMAIN}"

# Start backend
echo "Starting backend server..."
cd helo-74zip && PORT=3001 node backend/server.js &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 5

# Start Expo
echo "Starting Expo..."
# Bind to localhost and use port 19006 for the dev server, which gateway will proxy
cd helo-74zip && CI=1 npx expo start --web --port 19006 --host localhost &
EXPO_PID=$!
echo "Expo PID: $EXPO_PID"

# Start the local gateway/proxy (Port 5000 -> 3001 for /api, 5000 -> 8081 for others)
echo "Starting Gateway on port 5000..."
cd helo-74zip && node gateway.js &
GATEWAY_PID=$!
echo "Gateway PID: $GATEWAY_PID"

# Wait for Expo to be ready
sleep 10
wait

echo "================================"
echo "All services started!"
echo "Frontend available at: https://${REPLIT_DEV_DOMAIN}"
echo "Backend API at: https://${REPLIT_DEV_DOMAIN}/api"
echo "================================"

# Wait for all processes
wait
