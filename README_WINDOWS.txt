========================================================
    KLOUDSYNC+ NAS - WINDOWS MIGRATION GUIDE
========================================================

Welcome to your new NAS System! 
Follow these steps to set up KLOUDSYNC+ on your Lenovo Laptop.

--------------------------------------------------------
STEP 1: PREPARATION
--------------------------------------------------------
1. Connect to WiFi/Internet.
2. Unzip this folder to your Desktop (e.g., C:\Users\Koustubh\Desktop\NAS).

--------------------------------------------------------
STEP 2: INSTALLATION (One Time Only)
--------------------------------------------------------
1. Right-click 'INSTALL_WINDOWS.bat' and select "Run as Administrator".
2. It will try to install:
   - Node.js
   - Docker Desktop
3. IMPORTANT: If it installs Docker, you MUST restart your laptop.
4. After restart, open "Docker Desktop" app and accept the terms.
5. Run 'INSTALL_WINDOWS.bat' one more time to finish installing project libraries.

--------------------------------------------------------
STEP 3: RUNNING THE SERVER
--------------------------------------------------------
1. Make sure "Docker Desktop" is running in the background.
2. Double-click 'start_nas.bat'.
3. A black window will appear. DO NOT CLOSE IT.
4. Open your browser to: http://localhost:5173

--------------------------------------------------------
STEP 4: CONNECTING STORAGE
--------------------------------------------------------
1. Plug in your Pendrive or Hard Disk.
2. The Dashboard will automatically detect it (refresh if needed).
3. If you want Immich to save photos to this drive:
   - You may need to edit 'docker-compose.yml' or
   - Map your external drive letter (Example E:) in Docker settings.

--------------------------------------------------------
TROUBLESHOOTING
--------------------------------------------------------
* "Docker is not running": Open Docker Desktop app manually.
* "Backend Error": Run 'INSTALL_WINDOWS.bat' again to fix missing libraries.
* "Dashboard not loading": Wait 30 seconds after starting.

Enjoy your customized NAS!
- Antigravity
