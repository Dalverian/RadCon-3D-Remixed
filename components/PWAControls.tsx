import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { hapticTap, isNativeAndroid } from '../hooks/useAndroidFeatures';
import { AndroidIcon, CloseIcon, DownloadIcon, RadiationSymbol } from './Icons';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, offlineReady, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide inside native Capacitor Android APK or already-installed standalone PWA
  if (isInstalled || isNativeAndroid()) {
    return null;
  }

  const handleClick = async () => {
    hapticTap();
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#C8008F]/80 bg-[#C8008F] text-[#FFE100] font-semibold transition-colors hover:bg-[#ad007c] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'min-h-[44px] px-3 py-2 text-xs'
            : 'min-h-[48px] px-4 py-2.5 text-sm'
        }`}
      >
        {isInstallable ? (
          <DownloadIcon className="w-4 h-4 shrink-0" />
        ) : (
          <AndroidIcon className="w-4 h-4 shrink-0" />
        )}
        <span>{isInstallable ? 'Install Android App' : isIOS ? 'Add to Home' : 'Get Android App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/78 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border-t sm:border border-slate-700 bg-[#0F1623] px-5 pt-3 pb-6 safe-bottom text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-600/80 sm:hidden" aria-hidden="true" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <RadiationSymbol className="w-11 h-11 shrink-0" />
                <div>
                  <h2 id="pwa-install-title" className="font-display text-lg font-bold text-slate-50">
                    Run on Android
                  </h2>
                  <p className="text-xs text-slate-400">
                    {offlineReady
                      ? 'Offline cache active — playable in Airplane Mode.'
                      : 'Install on Android home screen or build the native APK.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close Android guide"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-300 mb-5 list-decimal list-inside">
                <li>
                  Tap the <strong className="text-white">Share</strong> button in Safari.
                </li>
                <li>
                  Tap <strong className="text-white">Add to Home Screen</strong>.
                </li>
                <li>
                  Launch <strong className="text-[#FFE100]">Rad-Con 3D</strong> offline anytime.
                </li>
              </ol>
            ) : (
              <div className="space-y-4 mb-5">
                <div>
                  <div className="text-xs font-semibold text-[#FFE100] mb-1.5">
                    Instant Install on Android Phone
                  </div>
                  <ol className="space-y-1.5 text-sm text-slate-300 list-decimal list-inside">
                    <li>Open this link in Chrome on your Android phone.</li>
                    <li>
                      Tap the menu (<strong className="text-white">⋮</strong>) and choose{' '}
                      <strong className="text-white">Install app</strong>.
                    </li>
                    <li>
                      Launches fullscreen with adaptive magenta-and-yellow trefoil icon and offline play.
                    </li>
                  </ol>
                </div>

                <div className="pt-3 border-t border-slate-800">
                  <div className="text-xs font-semibold text-slate-300 mb-1.5">
                    Native Android Studio APK / AAB Project Included
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    A complete Capacitor Android project lives in <code className="text-slate-200 font-mono-num">android/</code> with edge-to-edge immersive mode, native haptics, hardware Back support, and adaptive icons. Run <code className="text-slate-200 font-mono-num">npm run android:sync</code> then open <code className="text-slate-200 font-mono-num">android/</code> in Android Studio to build an APK or Play Store AAB.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[46px] rounded-xl bg-[#FFE100] hover:bg-yellow-300 text-[#0B1018] py-2.5 px-4 font-display text-base font-bold transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-40 safe-top rounded-lg border border-amber-400/50 bg-[#1a160c] px-4 py-1.5 text-xs font-medium text-amber-200 shadow-lg whitespace-nowrap">
      Offline Mode · Running locally from device storage
    </div>
  );
};
