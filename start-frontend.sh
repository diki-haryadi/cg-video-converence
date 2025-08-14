#!/bin/bash

echo "Starting React Frontend..."
cd "$(dirname "$0")/frontend"

# Kill any existing process on port 5173
lsof -ti:5173 | xargs kill -9 2>/dev/null || true

# Start the development server
npm run dev
