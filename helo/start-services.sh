#!/bin/bash

echo "Starting AfroConnect Backend..."
cd backend && node server.js &
BACKEND_PID=$!

sleep 3

echo "Backend started with PID: $BACKEND_PID"
echo "Starting Expo..."

cd ..
EXPO_PACKAGER_PROXY_URL=https://$REPLIT_DEV_DOMAIN REACT_NATIVE_PACKAGER_HOSTNAME=$REPLIT_DEV_DOMAIN npx expo start

trap "kill $BACKEND_PID 2>/dev/null" EXIT
