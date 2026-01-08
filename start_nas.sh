#!/bin/bash

# Function to clean up background processes on exit
cleanup() {
    echo "Stopping NebulaNAS..."
    # Kill the Node.js backend and Vite frontend
    kill $(jobs -p) 2>/dev/null
    # Optionally stop docker containers (remove # to enable)
    # docker-compose stop
    exit
}

# Trap Ctrl+C (SIGINT) to run cleanup
trap cleanup SIGINT

echo "=========================================="
echo "       Starting NebulaNAS (Mac M3)"
echo "=========================================="

echo "[1/3] Starting Docker Services (Immich, FileBrowser)..."
# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "Error: Docker is not running. Please start Docker Desktop first."
  exit 1
fi
docker-compose up -d

echo "[2/3] Starting System Monitor Backend..."
cd backend && node server.js &
# Wait a bit for backend to initialize
sleep 2

echo "[3/3] Starting Dashboard Interface..."
cd frontend && npm run dev &

echo "=========================================="
echo "NAS is Running!"
echo "------------------------------------------"
echo "Dashboard:    http://localhost:5178"
echo "Immich:       http://localhost:2283"
echo "File Browser: http://localhost:8080"
echo "------------------------------------------"
echo "To stop, press Ctrl+C"
echo "=========================================="

# Keep script running to maintain background processes
wait
