#!/bin/bash
echo "Starting Public Tunnel for Immich (Photo Gallery)..."
pkill -f "cloudflared tunnel --url http://localhost:2283"
# Start tunnel in background
./cloudflared tunnel --url http://localhost:2283 > immich_tunnel.log 2>&1 &
echo "Waiting for Public URL..."
sleep 5
# Extract URL
grep -o 'https://.*\.trycloudflare.com' immich_tunnel.log | head -n 1 > immich_public_url.txt
URL=$(cat immich_public_url.txt)
echo "===================================================="
echo "      IMMICH IS NOW PUBLIC TO THE WORLD"
echo "===================================================="
echo "Access Immich here: $URL"
echo "----------------------------------------------------"
echo "Instructions:"
echo "1. Open this URL on your phone or laptop."
echo "2. Login to Immich."
echo "3. Click 'Share' on any photo."
echo "4. The link generated will now default to this Public URL!"
echo "===================================================="
