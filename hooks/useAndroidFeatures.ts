import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { DEFAULT_ANDROID_SETTINGS, STORAGE_SETTINGS_KEY } from '../constants';
import type { AndroidSettings } from '../types';

let hapticsEnabledGlobal = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabledGlobal = enabled;
}

export function isNativeAndroid(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

function triggerWebVibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore vibration errors on unsupported browsers
  }
}

export function hapticRamPickup(): void {
  if (!hapticsEnabledGlobal) return;
  if (isNativeAndroid()) {
    void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    return;
  }
  triggerWebVibrate([20, 26, 34]);
}

export function hapticRadiationHit(heavy: boolean): void {
  if (!hapticsEnabledGlobal) return;
  if (isNativeAndroid()) {
    void Haptics.impact({
      style: heavy ? ImpactStyle.Heavy : ImpactStyle.Light,
    }).catch(() => {});
    return;
  }
  triggerWebVibrate(heavy ? [72] : [26]);
}

export function hapticLevelClear(): void {
  if (!hapticsEnabledGlobal) return;
  if (isNativeAndroid()) {
    void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    return;
  }
  triggerWebVibrate([28, 38, 60]);
}

export function hapticDeath(): void {
  if (!hapticsEnabledGlobal) return;
  if (isNativeAndroid()) {
    void Haptics.vibrate({ duration: 240 }).catch(() => {});
    return;
  }
  triggerWebVibrate([120, 60, 180]);
}

export function hapticTap(): void {
  if (!hapticsEnabledGlobal) return;
  if (isNativeAndroid()) {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    return;
  }
  triggerWebVibrate(14);
}

export function useAndroidSettings(): {
  settings: AndroidSettings;
  updateSettings: (patch: Partial<AndroidSettings>) => void;
  resetSettings: () => void;
} {
  const [settings, setSettings] = useState<AndroidSettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_ANDROID_SETTINGS;
    try {
      const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (!raw) return DEFAULT_ANDROID_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<AndroidSettings>;
      return {
        ...DEFAULT_ANDROID_SETTINGS,
        ...parsed,
      };
    } catch {
      return DEFAULT_ANDROID_SETTINGS;
    }
  });

  useEffect(() => {
    setHapticsEnabled(settings.hapticsEnabled);
    try {
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AndroidSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_ANDROID_SETTINGS);
  }, []);

  return { settings, updateSettings, resetSettings };
}

export function useTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      isNativeAndroid() ||
      window.matchMedia('(pointer: coarse)').matches ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)
    );
  });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setIsTouch(isNativeAndroid() || mq.matches || navigator.maxTouchPoints > 0);
    };
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  return isTouch;
}

export function useAndroidImmersiveBar(): void {
  useEffect(() => {
    if (!isNativeAndroid()) return;
    void StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
    void StatusBar.setBackgroundColor({ color: '#0B1018' }).catch(() => {});
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    void StatusBar.hide().catch(() => {});
  }, []);
}

interface AndroidLifecycleOptions {
  isPlaying: boolean;
  onBackgroundPause: () => void;
  onBackPressed: () => boolean; // return true if handled inside app
}

export function useAndroidLifecycle({
  isPlaying,
  onBackgroundPause,
  onBackPressed,
}: AndroidLifecycleOptions): void {
  const backGuardActiveRef = useRef(false);
  const onBackgroundPauseRef = useRef(onBackgroundPause);
  const onBackPressedRef = useRef(onBackPressed);

  onBackgroundPauseRef.current = onBackgroundPause;
  onBackPressedRef.current = onBackPressed;

  // Native Capacitor Android App lifecycle & hardware Back button
  useEffect(() => {
    if (!isNativeAndroid()) return;

    const stateHandlePromise = CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
        onBackgroundPauseRef.current();
      }
    });

    const backHandlePromise = CapacitorApp.addListener('backButton', () => {
      const handled = onBackPressedRef.current();
      if (!handled) {
        void CapacitorApp.minimizeApp().catch(() => {
          void CapacitorApp.exitApp().catch(() => {});
        });
      }
    });

    return () => {
      void stateHandlePromise.then((h) => h.remove());
      void backHandlePromise.then((h) => h.remove());
    };
  }, []);

  // Browser / Android Chrome PWA backgrounding pause
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        onBackgroundPauseRef.current();
      }
    };
    const onPageHide = () => {
      onBackgroundPauseRef.current();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  // Android Chrome PWA / gesture Back button interception during active gameplay
  useEffect(() => {
    if (isNativeAndroid()) return;
    if (isPlaying && !backGuardActiveRef.current) {
      try {
        window.history.pushState({ radconAndroidPlaying: true }, '');
        backGuardActiveRef.current = true;
      } catch {
        // Ignore sandboxed frame history restrictions
      }
    } else if (!isPlaying) {
      backGuardActiveRef.current = false;
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isNativeAndroid()) return;
    const onPopState = () => {
      const handled = onBackPressedRef.current();
      if (handled) {
        try {
          window.history.pushState({ radconAndroidPlaying: true }, '');
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
}

export function useWakeLock(active: boolean): void {
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator) || !navigator.wakeLock) {
      return;
    }

    let cancelled = false;

    const releaseLock = async () => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
          // ignore release errors
        }
      }
    };

    const requestLock = async () => {
      if (cancelled || !active || document.visibilityState !== 'visible') return;
      if (sentinelRef.current && !sentinelRef.current.released) return;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
        } else {
          sentinelRef.current = sentinel;
        }
      } catch {
        // Wake lock can be rejected on low battery or before user gesture
      }
    };

    if (active) {
      void requestLock();
    } else {
      void releaseLock();
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && active) {
        void requestLock();
      } else {
        void releaseLock();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void releaseLock();
    };
  }, [active]);
}

export function useFullscreen(): {
  isSupported: boolean;
  isFullscreen: boolean;
  toggleFullscreen: () => Promise<void>;
} {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );

  const isSupported =
    !isNativeAndroid() &&
    typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled) &&
    typeof document.documentElement?.requestFullscreen === 'function';

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!isSupported) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen requests may be denied inside embedded frames
    }
  }, [isSupported]);

  return { isSupported, isFullscreen, toggleFullscreen };
}
