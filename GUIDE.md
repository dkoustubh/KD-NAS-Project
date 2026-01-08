# NebulaNAS Setup Guide

Welcome to your custom NAS solution! This project transforms your Lenovo laptop and 8TB drive into a powerful cloud server.

## 🚀 Prerequisites

1.  **Node.js**: Ensure Node.js is installed. [Download Here](https://nodejs.org/)
2.  **Docker Desktop**: You need Docker to run Immich and the File Manager. [Download Here](https://www.docker.com/products/docker-desktop/)
3.  **External Drive**: Connect your 8TB Seagate FireCuda.

## 🛠️ Step 1: Configuration

1.  Open the `.env` file in this folder.
2.  Change `UPLOAD_LOCATION` to point to a folder on your 8TB drive.
    *   **Tip**: On Windows Docker, drives are often mounted at `/run/desktop/mnt/host/c/...` or you might need to enable File Sharing in Docker Settings.
    *   *Simplest Path*: If your drive is `D:`, use `/run/desktop/mnt/host/d/NAS_Data` or check "Docker Desktop -> Settings -> Resources -> File Sharing".

## 🏠 Step 2: Prevent Sleep (CRITICAL)

Your laptop must stay "awake" to serve files, even if the lid is closed.

1.  Go to **Windows Settings > System > Power & battery**.
2.  Set **Screen and sleep** settings:
    *   "On battery power, put my device to sleep after": **Never**
    *   "When plugged in, put my device to sleep after": **Never**
    *   "When plugged in, turn off my screen after": **5 minutes** (Saves power, keeps server running).
3.  **Lid Close Action**:
    *   Search for "Control Panel" > "Hardware and Sound" > "Power Options" > "Choose what closing the lid does".
    *   Set "When I close the lid" to **Do nothing** (Plugged in).

## 🌐 Step 3: Access from Anywhere

To access your NAS from outside your home (without port forwarding risks), use **Tailscale**.

1.  install **Tailscale** on your Laptop: [tailscale.com](https://tailscale.com/)
2.  Install Tailscale on your Phone/Remote Computer.
3.  Log in to both.
4.  You can now access your NAS using the **Tailscale IP address** of your laptop (e.g., `http://100.x.y.z:3000`).

## ▶️ Step 4: Start the NAS

1.  Double-click `start_nas.bat` (created in this folder).
    *   This will launch the Dashboard, Backend, and Docker containers.
2.  Open your browser to:
    *   **Dashboard**: `http://localhost:5173`
    *   **Immich (Photos)**: `http://localhost:2283`
    *   **File Browser**: `http://localhost:8080` (Default User: `admin`, Pass: `admin`)

## 📊 Dashboard Features

*   **Real-time Analytics**: CPU, RAM, Network speeds.
*   **Storage Monitoring**: Tracks your 8TB drive usage.
*   **App Launcher**: Quick links to your services.
*   **Speed Test**: Check your ISP connection.

## 🔐 Security Note

*   **File Browser** allows you to create users and assign specific folders/permissions. Go to **File Browser > Settings > User Management** to create accounts for family/friends with passwords.
