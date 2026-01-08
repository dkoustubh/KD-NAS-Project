@echo off
SETLOCAL EnableDelayedExpansion

TITLE NebulaNAS Installer for Windows

ECHO ==========================================
ECHO    NebulaNAS Installer for Windows
ECHO ==========================================

:: 1. Check for Winget
where winget >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    ECHO Winget is required but not found. Please update Windows App Installer.
    PAUSE
    EXIT /B
)

:: 2. Install Dependencies
ECHO Checking dependencies...
winget install OpenJS.NodeJS
winget install Cloudflare.Cloudflared

:: 3. Check/Install Docker
where docker >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    ECHO Docker not found. Installing Docker Desktop...
    winget install Docker.DockerDesktop
    ECHO.
    ECHO Please restart your computer if required, then run this script again.
    ECHO If Docker is installed but not running, please start it now.
    PAUSE
) ELSE (
    ECHO Docker is installed.
)

:: Verify Docker is running
docker info >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    ECHO Docker is NOT running. Please open Docker Desktop and wait for it to start.
    PAUSE
    docker info >nul 2>nul
    IF %ERRORLEVEL% NEQ 0 (
        ECHO Docker still not detected. Exiting.
        PAUSE
        EXIT /B
    )
)

:: 4. Drive Setup
ECHO ------------------------------------------
wmic logicaldisk get deviceid, volumename, description
ECHO ------------------------------------------
SET /P DRIVE_LETTER="Enter the Drive Letter for your NAS Drive (e.g. D:): "

:: Remove trailing backslash if user typed D:\
SET DRIVE_LETTER=%DRIVE_LETTER::\=:%
SET DRIVE_LETTER=%DRIVE_LETTER:\=%
:: Ensure format is D:
IF "%DRIVE_LETTER:~-1%" NEQ ":" SET DRIVE_LETTER=%DRIVE_LETTER%:

SET NAS_ROOT=%DRIVE_LETTER%\KD_NAS

ECHO Setting up folders on %NAS_ROOT%...
md "%NAS_ROOT%\FileShare" 2>nul
md "%NAS_ROOT%\Backups" 2>nul
md "%NAS_ROOT%\Paperless\data" 2>nul
md "%NAS_ROOT%\Paperless\media" 2>nul
md "%NAS_ROOT%\Documents" 2>nul

:: Update .env (PowerShell helper to replace safely)
ECHO Updating Configuration...
powershell -Command "(Get-Content .env) -replace 'NAS_ROOT=.*', 'NAS_ROOT=\"%NAS_ROOT:\=/%\"' | Set-Content .env"

ECHO Drive configured.

:: 5. Run Project
ECHO Installing Project Dependencies...
cd frontend
call npm install
cd ..
cd backend
call npm install
cd ..

ECHO Setup Complete! Starting NebulaNAS...
call start_nas.bat
