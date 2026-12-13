import React from 'react';
import type { AndroidGraphicsQuality, AndroidSettings, JoystickMode } from '../types';
import { hapticTap } from '../hooks/useAndroidFeatures';
import { CloseIcon } from './Icons';

interface AndroidSettingsSheetProps {
  open: boolean;
  settings: AndroidSettings;
  onUpdate: (patch: Partial<AndroidSettings>) => void;
  onReset: () => void;
  onClose: () => void;
}

const QUALITY_OPTIONS: { value: AndroidGraphicsQuality; label: string; hint: string }[] = [
  { value: 'performance', label: 'Battery', hint: '60 FPS · No Shadows' },
  { value: 'balanced', label: 'Balanced', hint: '1.5× · Shadows' },
  { value: 'ultra', label: 'Ultra', hint: '2× Native · Crisp' },
];

const JOYSTICK_OPTIONS: { value: JoystickMode; label: string }[] = [
  { value: 'dynamic', label: 'Floating' },
  { value: 'fixed', label: 'Fixed' },
];

export const AndroidSettingsSheet: React.FC<AndroidSettingsSheetProps> = ({
  open,
  settings,
  onUpdate,
  onReset,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border-t sm:border border-slate-700/90 bg-[#0F1623] px-5 pt-3 pb-6 safe-bottom shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Material 3 Android Sheet Drag Handle */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-600/80 sm:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 id="android-settings-title" className="font-display text-xl font-bold text-slate-50">
              Controls & Display
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Saved locally on your device
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              hapticTap();
              onClose();
            }}
            aria-label="Close settings"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-slate-200 hover:bg-slate-800 active:scale-95 transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 pt-4">
          {/* Touch Controls Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-100">On-Screen Touch Controls</div>
              <div className="text-xs text-slate-400">
                Thumbstick & Jump pad (Bluetooth gamepads also work)
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.touchControls}
              onClick={() => {
                hapticTap();
                onUpdate({ touchControls: !settings.touchControls });
              }}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                settings.touchControls
                  ? 'border-[#FFE100] bg-[#FFE100]'
                  : 'border-slate-600 bg-slate-800'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 rounded-full transition-transform ${
                  settings.touchControls
                    ? 'translate-x-7 bg-[#0B1018]'
                    : 'translate-x-1 bg-slate-300'
                }`}
              />
            </button>
          </div>

          {/* Joystick Style Segmented Control */}
          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-100">Thumbstick Style</div>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-900 p-1 border border-slate-800">
              {JOYSTICK_OPTIONS.map((opt) => {
                const active = settings.joystickMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      hapticTap();
                      onUpdate({ joystickMode: opt.value });
                    }}
                    className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FFE100] text-[#0B1018]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Control Handedness */}
          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-100">Thumb Layout</div>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-900 p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  onUpdate({ leftHanded: false });
                }}
                className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  !settings.leftHanded
                    ? 'bg-[#FFE100] text-[#0B1018]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Right-Handed
              </button>
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  onUpdate({ leftHanded: true });
                }}
                className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  settings.leftHanded
                    ? 'bg-[#FFE100] text-[#0B1018]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Left-Handed
              </button>
            </div>
          </div>

          {/* Camera Sensitivity Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="look-sens-slider" className="text-sm font-semibold text-slate-100">
                Camera Look Sensitivity
              </label>
              <span className="font-mono-num text-xs font-bold text-[#FFE100]">
                {settings.lookSensitivity.toFixed(1)}×
              </span>
            </div>
            <input
              id="look-sens-slider"
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={settings.lookSensitivity}
              onChange={(e) => onUpdate({ lookSensitivity: Number(e.target.value) })}
              className="w-full accent-[#FFE100] h-2 cursor-pointer"
            />
          </div>

          {/* Geiger & SFX Volume Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="master-vol-slider" className="text-sm font-semibold text-slate-100">
                Geiger & Audio Volume
              </label>
              <span className="font-mono-num text-xs font-bold text-[#FFE100]">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              id="master-vol-slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => onUpdate({ masterVolume: Number(e.target.value) })}
              className="w-full accent-[#FFE100] h-2 cursor-pointer"
            />
          </div>

          {/* Graphics / Battery Quality Preset */}
          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-100">Graphics & Battery Preset</div>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-900 p-1 border border-slate-800">
              {QUALITY_OPTIONS.map((opt) => {
                const active = settings.graphicsQuality === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      hapticTap();
                      onUpdate({ graphicsQuality: opt.value });
                    }}
                    className={`min-h-[48px] flex flex-col items-center justify-center rounded-lg px-2 py-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFE100] text-[#0B1018]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-bold whitespace-nowrap">{opt.label}</span>
                    <span
                      className={`text-[10px] whitespace-nowrap ${
                        active ? 'text-[#0B1018]/80' : 'text-slate-400'
                      }`}
                    >
                      {opt.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle Row: Haptics, Radar, Invert Y */}
          <div className="space-y-3 pt-1 border-t border-slate-800">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-100">Android Haptic Feedback</div>
                <div className="text-xs text-slate-400">Vibrate on RAM pickup and exposure hits</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.hapticsEnabled}
                onClick={() => {
                  const next = !settings.hapticsEnabled;
                  onUpdate({ hapticsEnabled: next });
                }}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  settings.hapticsEnabled
                    ? 'border-[#FFE100] bg-[#FFE100]'
                    : 'border-slate-600 bg-slate-800'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full transition-transform ${
                    settings.hapticsEnabled
                      ? 'translate-x-7 bg-[#0B1018]'
                      : 'translate-x-1 bg-slate-300'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-100">RAM Proximity Radar</div>
                <div className="text-xs text-slate-400">Show yellow bag & hazard scanner in HUD</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showRadar}
                onClick={() => {
                  hapticTap();
                  onUpdate({ showRadar: !settings.showRadar });
                }}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  settings.showRadar
                    ? 'border-[#FFE100] bg-[#FFE100]'
                    : 'border-slate-600 bg-slate-800'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full transition-transform ${
                    settings.showRadar
                      ? 'translate-x-7 bg-[#0B1018]'
                      : 'translate-x-1 bg-slate-300'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-100">Invert Vertical Look</div>
                <div className="text-xs text-slate-400">Reverse vertical camera drag direction</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.invertY}
                onClick={() => {
                  hapticTap();
                  onUpdate({ invertY: !settings.invertY });
                }}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  settings.invertY
                    ? 'border-[#FFE100] bg-[#FFE100]'
                    : 'border-slate-600 bg-slate-800'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full transition-transform ${
                    settings.invertY
                      ? 'translate-x-7 bg-[#0B1018]'
                      : 'translate-x-1 bg-slate-300'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onReset();
              }}
              className="min-h-[46px] rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onClose();
              }}
              className="flex-1 min-h-[46px] rounded-xl bg-[#FFE100] px-4 py-2.5 font-display text-base font-bold text-[#0B1018] hover:bg-yellow-300 active:scale-[0.98] transition-colors whitespace-nowrap cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
