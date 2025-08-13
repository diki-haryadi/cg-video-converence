#!/bin/bash

echo "Starting Go WebRTC Signaling Server..."
cd "$(dirname "$0")/backend"
go run main.go
