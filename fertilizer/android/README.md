# 📱 AgriSupply Android App Setup & Build Guide

This directory contains the complete native Android project for **AgriSupply**.

---

## 🚀 Option 1: Open in Android Studio (Recommended)

1. Open **Android Studio**.
2. Click **Open** and select the `android/` folder:
   `c:\Users\Whynew\Downloads\fertilizer_with_razorpay\fertilizer\android`
3. Wait for Gradle Sync to complete.
4. Connect your Android phone (or start an Android Virtual Device / Emulator).
5. Click the green **Run ▶** button (or press `Shift + F10`).
6. To generate a standalone `.apk` file:
   - Go to **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
   - The compiled APK will be created at:
     `android/app/build/outputs/apk/debug/app-debug.apk`

---

## ⚡ Option 2: 1-Click Instant Install on any Android Phone (PWA)

No Android Studio or USB cable required:

1. Open your Android phone's browser (**Google Chrome** or **Samsung Internet**).
2. Go to your app URL (e.g. `http://<your-computer-ip>:3000/shop.html` or deployed link).
3. A banner will appear at the bottom: **"📱 Install AgriSupply App"**.
4. Tap **Install** (or tap Chrome Menu **⋮** > **Add to Home Screen** / **Install App**).
5. The AgriSupply icon will appear on your Android home screen and app drawer with:
   - Fullscreen standalone app experience (no browser URL bar).
   - Camera & hardware access for AI Leaf Scanning.
   - Offline caching for rural farming use.

---

## ⚙️ Configuration

To point the Android app to a live deployed backend URL:
- Open `android/app/src/main/res/values/strings.xml`
- Change `app_url` to your live domain or LAN IP:
  ```xml
  <string name="app_url">https://your-agrisupply-domain.com/shop.html</string>
  ```
