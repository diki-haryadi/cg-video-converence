#!/bin/bash

echo "Starting Go WebRTC Signaling Server..."
cd "$(dirname "$0")/backend"

# Kill any existing process on port 8080
lsof -ti:8080 | xargs kill -9 2>/dev/null || true

# Start the server
go run main.go
