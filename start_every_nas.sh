#!/bin/bash

# Function to clean up background processes on exit
cleanup() {
    echo "Stopping NebulaNAS and Cloudflare Tunnel..."
    # Kill all child processes (node, vite, cloudflared)
    pkill -P $$ 
    exit
}

# Trap Ctrl+C (SIGINT) to run cleanup
trap cleanup SIGINT

echo "=========================================="
echo "       Starting NebulaNAS (Mac M3)"
echo "=========================================="

echo "[1/4] Starting Docker Services..."
# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "Error: Docker is not running. Please start Docker Desktop first."
  exit 1
fi
docker-compose up -d

echo "[2/4] Starting System Monitor Backend..."
cd backend && node server.js &
# Wait for backend to be ready
sleep 2

echo "[3/4] Starting Dashboard Interface..."
cd frontend && npm run dev &
# Wait for frontend to be possibly ready
sleep 3

echo "[4/4] Starting Cloudflare Tunnel..."
# Assuming cloudflared is in the current directory or PATH.
# Pointing to the config.yml in the current directory.
if [ -f "./cloudflared" ]; then
    ./cloudflared tunnel --config ./config.yml run &
else
    cloudflared tunnel --config ./config.yml run &
fi

echo "=========================================="
echo "NAS and Remote Access are Running!"
echo "------------------------------------------"
echo "Local Dashboard:    http://localhost:5178"
echo "Remote Dashboard:   https://nas.koustubhdeodhar.in"
echo "Remote Photos:      https://photos.koustubhdeodhar.in"
echo "Remote Files:       https://files.koustubhdeodhar.in"
echo "------------------------------------------"
echo "To stop, press Ctrl+C"
echo "=========================================="

# Keep script running to maintain background processes
wait
