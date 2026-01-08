@echo off
title KLOUDSYNC+ NAS SERVER
color 0A

echo ========================================================
echo        STARTING KLOUDSYNC+ NAS SERVER
echo ========================================================

:: --- STEP 1: START DOCKER SERVICES ---
echo.
echo [1/3] Starting Storage Services (Immich, FileBrowser)...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is NOT running. 
    echo Please open 'Docker Desktop' and wait for it to start.
    pause
    exit
)
docker-compose up -d

:: --- STEP 2: START BACKEND ---
echo.
echo [2/3] Starting System API Server...
cd backend
start /B "KLOUDSYNC BACKEND" node server.js
cd ..

:: --- STEP 3: START FRONTEND ---
echo.
echo [3/3] Starting Dashboard UI...
echo.
echo The dashboard will launch in your browser shortly...
cd frontend
start /B "KLOUDSYNC FRONTEND" npm run dev -- --host
cd ..

echo.
echo ========================================================
echo            SYSTEM IS LIVE
echo ========================================================
echo Dashboard:    http://localhost:5173
echo Immich:       http://localhost:2283
echo File Browser: http://localhost:8080
echo.
echo [NOTE] DONT CLOSE THIS WINDOW. MINIMIZE IT.
echo ========================================================

:: Keep window open
pause
