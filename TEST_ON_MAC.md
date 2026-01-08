# Testing NebulaNAS on Mac M3 (Pendrive Edition)

Since you are testing currently with a MacBook and a SanDisk Pendrive, follow these specific steps.

## 1. Configure the Pendrive
macOS mounts external drives in the `/Volumes` folder. We need to tell the NAS software to use your Pendrive for storage.

1.  **Find your Pendrive Name**:
    *   Open Terminal.
    *   Run: `ls /Volumes`
    *   Note the name of your USB drive (e.g., `SanDisk`, `USB_DRIVE`, `Untitled`).

2.  **Update Configuration (ALREADY DONE)**:
    *   I have automatically updated your `.env` file to point to:
        ```env
        UPLOAD_LOCATION=/Volumes/KD
        ```
    *   No action needed here for you!

3.  **Grant Docker Permission** (Important on Mac):
    *   **If you see "Directory sharing is limited..." error, this is the fix!**
    *   Open **Docker Desktop**.
    *   Go to **Settings (Gear Icon) -> Resources -> File Sharing**.
    *   **TRICK**: If `/Volumes/KD` doesn't work, just add `/Volumes` (the folder above it).
    *   Click the **(+)** button.
    *   Press **Shift + Command + G** (Go to Folder).
    *   Type `/Volumes` and click **Go**, then click **Open**.
    *   Click "Apply & Restart".

## 2. Remote Access (Connect from Mobile/Outside)
To access this NAS from your mobile phone *without* being on the same Wi-Fi, we will use **Tailscale** (easiest, most secure method).

### Step A: Setup on Mac (Host)
1.  Download **Tailscale** for macOS: [App Store Link](https://apps.apple.com/us/app/tailscale/id1475387142) or [Download](https://tailscale.com/download/mac).
2.  Install and Open.
3.  **Log in** (use Google, Apple, etc.).
4.  Your Mac will now have a "Machine Name" (e.g., `admins-macbook`) and an IP (e.g., `100.80.50.12`).

### Step B: Setup on Mobile (Client)
1.  Download **Tailscale App** on your phone (iOS/Android).
2.  **Log in** with the **SAME account** you used on the Mac.
3.  Ensure the toggle is **Active (Connected)** properly on both devices.

### Step C: Connect!
1.  Look at the Tailscale app on your phone. You should see your Mac listed in the device list.
2.  Copy the IP address of your Mac from the list (starts with `100.x.x.x`).
3.  Open your phone's web browser (Chrome/Safari) and go to:
    *   **Dashboard**: `http://<YOUR-TAILSCALE-IP>:5173`
    *   **Immich**: `http://<YOUR-TAILSCALE-IP>:2283`
    *   **Files**: `http://<YOUR-TAILSCALE-IP>:8080`

**Note**: Since we enabled `--host` for the dashboard, it will be accessible over this network.

## 3. Start the NAS
1.  Open Terminal in this folder (`/Users/admin/Desktop/KD NAS Project`).
2.  Run:
    ```bash
    ./start_nas.sh
    ```
3.  Keep the terminal open.
