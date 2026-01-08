#!/bin/bash

# ANSI Color Codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}==========================================${NC}"
echo -e "${BLUE}   NebulaNAS Installer for macOS${NC}"
echo -e "${BLUE}==========================================${NC}"

# 1. Check/Install Homebrew
if ! command -v brew &> /dev/null; then
    echo "Homebrew not found. Installing..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
else
    echo -e "${GREEN}✔ Homebrew is installed.${NC}"
fi

# 2. Install Dependencies (Node.js, Cloudflared)
echo "Checking dependencies..."
brew install node
brew install cloudflare/cloudflare/cloudflared

# 3. Check/Install Docker
if ! command -v docker &> /dev/null; then
    echo "Docker not found. Installing Docker Desktop..."
    brew install --cask docker
    echo "Please open Docker Desktop from Applications to finish setup, then press Enter."
    read
else
    echo -e "${GREEN}✔ Docker is installed.${NC}"
fi

# Ensure Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Docker is not running! Please start Docker Desktop and wait a moment.${NC}"
    echo "Press Enter when Docker is running..."
    read
fi

# 4. Drive Setup
echo -e "${BLUE}------------------------------------------${NC}"
echo "Available Volumes:"
ls /Volumes
echo -e "${BLUE}------------------------------------------${NC}"
echo "Enter the exact name of your External Drive (e.g. 'KD' or 'Untitled'):"
read DRIVE_NAME

NAS_ROOT="/Volumes/$DRIVE_NAME/KD_NAS"

echo "Setting up folders on $NAS_ROOT..."
mkdir -p "$NAS_ROOT/FileShare"
mkdir -p "$NAS_ROOT/Backups"
mkdir -p "$NAS_ROOT/Paperless/data"
mkdir -p "$NAS_ROOT/Paperless/media"
mkdir -p "$NAS_ROOT/Documents"

# Update .env
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo -e "${RED}IMPORTANT: On macOS, you MUST allow Docker to access external drives.${NC}"
    echo "1. Open Docker Desktop -> Settings -> Resources -> File Sharing"
    echo "2. Add path: /Volumes"
    echo "3. Click 'Apply & Restart'"
    echo "Press Enter once you have done this (or if already configured)..."
    read
    sed -i '' "s|NAS_ROOT=.*|NAS_ROOT=\"$NAS_ROOT\"|" .env
else
    sed -i "s|NAS_ROOT=.*|NAS_ROOT=\"$NAS_ROOT\"|" .env
fi

echo -e "${GREEN}✔ Drive configured.${NC}"

# 5. Run Project
echo "Installing Project Dependencies..."
cd frontend && npm install
cd ..
cd backend && npm install
cd ..

echo -e "${GREEN}✔ Setup Complete! Starting NebulaNAS...${NC}"
./start_every_nas.sh
