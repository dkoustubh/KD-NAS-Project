# 🌍 Accessing KD NAS from Anywhere (Files & Photos)

To upload photos and access files when you are **not** on your home Wi-Fi (e.g., using Mobile Data or from a different city), we will use **Tailscale**. It creates a secure, private tunnel directly to your laptop.

## 🚀 Step 1: Activate Tailscale on your Mac
1. Open the **Tailscale** application on your Mac (it is already installed).
2. Click the icon in the menu bar (top right) and select **Log In**.
3. Sign in with your Google account.
4. Your Mac will now have a "Tailscale IP" (e.g., `100.x.y.z`).

## 📱 Step 2: Setup on your Phone
1. Download the **Tailscale App** from the App Store or Play Store.
2. Log in with the **same Google account** you used on the Mac.
3. Turn the switch **ON** (top left corner of the app).
    * It should say "Active".

## 🔗 Step 3: Connect Immich Remotely
Now that both devices are on the secure network:

1. Open the tailscale app on your phone and find your Laptop's name (e.g., `macbook-pro`).
2. Copy the **IP Address** shown next to it (starts with `100.x...`).
3. Open the **Immich App**.
4. Change the Server Endpoint to:
   ```text
   http://YOUR_TAILSCALE_IP:2283
   ```
   *(Example: `http://100.101.102.103:2283`)*

## ✅ You're Done!
Your photos will now back up automatically, no matter where you are in the world, as long as your Laptop is turned on and connected to the internet.
