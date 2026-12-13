# Building Rad-Con Scroller for Android & Google Play Store

Rad-Con Scroller is built specifically as an Android game with native Capacitor bridges (`@capacitor/core`, `@capacitor/app`, `@capacitor/haptics`, `@capacitor/status-bar`), a ready-to-sync native Android project in `android/`, dynamic floating & fixed multi-touch controls, Bluetooth/USB controller support, tactical RAM radar, Android graphics/battery presets, and offline PWA installability.

## Option 1: Build Native Offline APK / AAB in Android Studio (Recommended)

The native Android project (`android/`) is already scaffolded with:
- Edge-to-edge sticky immersive fullscreen (`MainActivity.java`)
- OpenGL ES 3.0 hardware-accelerated WebView & punch-hole cutout (`shortEdges`) support
- Native Android `Vibrator` haptics, `WAKE_LOCK`, hardware/gesture Back button pause handling, and background audio focus suspension
- Android 8+ adaptive vector trefoil icons (with Android 13+ Material You monochrome support)

### Build Steps
1. Install the local Capacitor Android CLI & platform package once:
   ```bash
   npm install -D @capacitor/cli && npm install @capacitor/android
   ```
2. Build the production web bundle and sync assets & plugins into `android/`:
   ```bash
   npm run android:sync
   ```
3. Open `android/` in Android Studio:
   ```bash
   npm run android:open
   ```
4. Build a debug APK (**Build > Build APK(s)**) to sideload onto any Android device, or generate a signed Play Store bundle (**Build > Generate Signed Bundle / APK > Android App Bundle (.aab)**).

## Option 2: Direct Install on Any Android Phone (Offline PWA)
1. Open the hosted URL in Chrome on Android.
2. Tap **Install Android App** inside the app (or Chrome menu **⋮ > Install app**).
3. Launch fullscreen from your Android home screen — runs 100% offline.

## Option 3: Trusted Web Activity (TWA) via Bubblewrap
1. Replace `REPLACE_WITH_YOUR_DEPLOYED_HTTPS_HOST` in `twa-manifest.json` with your HTTPS domain.
2. Run `bubblewrap update && bubblewrap build`, then add your Play App Signing SHA-256 fingerprint to `public/.well-known/assetlinks.json`.
