/**
 * Capacitor native Android configuration for Rad-Con Scroller.
 * Bundles the production Vite build (dist/) inside the offline Android APK / AAB
 * located in ./android/.
 */
const config = {
  appId: 'com.radcon.scroller3d',
  appName: 'Rad-Con Scroller',
  webDir: 'dist',
  android: {
    backgroundColor: '#0B1018',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#0B1018',
    },
  },
};

export default config;
