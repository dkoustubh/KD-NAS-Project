#!/bin/bash
# Color codes
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
ORANGE='\033[0;33m' 
NC='\033[0m' # No Color

echo -e "========================================================"
echo -e "       ${GREEN}KLOUDSYNC+ DOMAIN SETUP WIZARD${NC}"
echo -e "           Target: ${CYAN}koustubhdeodhar.in${NC}"
echo -e "========================================================"
echo ""

# Check for cloudflared
if [ ! -f "./cloudflared" ]; then
    echo "Error: cloudflared not found!"
    exit 1
fi

echo -e "${ORANGE}STEP 1: AUTHENTICATION${NC}"
echo "A browser window will open."
echo "Please log in to Cloudflare and select 'koustubhdeodhar.in'."
echo "If you haven't added the domain to Cloudflare yet, please do that first online!"
echo ""
read -p "Press Enter to open login page..."
./cloudflared tunnel login

echo ""
echo -e "${ORANGE}STEP 2: CREATING TUNNEL${NC}"
# Attempt to delete old tunnel if exists to avoid conflicts
./cloudflared tunnel delete -f kd-nas-tunnel >/dev/null 2>&1
# Create new named tunnel
./cloudflared tunnel create kd-nas-tunnel
# Extract UUID
TUNNEL_UUID=$(./cloudflared tunnel list | grep kd-nas-tunnel | awk '{print $1}')

if [ -z "$TUNNEL_UUID" ]; then
    echo "Error: Failed to create tunnel or retrieve UUID."
    exit 1
fi

echo -e "Tunnel Created with ID: ${CYAN}$TUNNEL_UUID${NC}"

echo ""
echo -e "${ORANGE}STEP 3: CONFIGURATION${NC}"
# Create config.yml
cat > config.yml <<EOF
tunnel: $TUNNEL_UUID
credentials-file: /Users/admin/.cloudflared/$TUNNEL_UUID.json

ingress:
  # Dashboard (Command Center)
  - hostname: nas.koustubhdeodhar.in
    service: http://localhost:5178
  # Immich (Photos)
  - hostname: photos.koustubhdeodhar.in
    service: http://localhost:2283
  # 404 Catch-all
  - service: http_status:404
EOF
echo "Configuration saved to config.yml"

echo ""
echo -e "${ORANGE}STEP 4: DNS ROUTING${NC}"
echo "Mapping subdomains..."

# Route 'nas' subdomain
echo "Routing nas.koustubhdeodhar.in..."
./cloudflared tunnel route dns kd-nas-tunnel nas.koustubhdeodhar.in

# Route 'photos' subdomain
echo "Routing photos.koustubhdeodhar.in..."
./cloudflared tunnel route dns kd-nas-tunnel photos.koustubhdeodhar.in

echo ""
echo -e "========================================================"
echo -e "       ${GREEN}SETUP COMPLETE!${NC}"
echo -e "========================================================"
echo -e "Your Permanent Links will be:"
echo -e "1. Dashboard: ${CYAN}https://nas.koustubhdeodhar.in${NC}"
echo -e "2. Immich:    ${CYAN}https://photos.koustubhdeodhar.in${NC}"
echo ""
echo -e "Starting Tunnel now..."
./cloudflared tunnel run kd-nas-tunnel
