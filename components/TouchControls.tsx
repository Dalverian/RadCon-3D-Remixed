import React, { useEffect, useRef, useState } from 'react';
import type { JoystickMode, MobileInputState } from '../types';
import { hapticTap } from '../hooks/useAndroidFeatures';
import { CameraResetIcon } from './Icons';

interface TouchControlsProps {
  visible: boolean;
  joystickMode: JoystickMode;
  leftHanded: boolean;
  inputRef: React.MutableRefObject<MobileInputState>;
}

const STICK_RADIUS = 48;

export const TouchControls: React.FC<TouchControlsProps> = ({
  visible,
  joystickMode,
  leftHanded,
  inputRef,
}) => {
  const fixedPadRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const jumpPointerIdRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dynamicOrigin, setDynamicOrigin] = useState<{ x: number; y: number } | null>(null);
  const [stickActive, setStickActive] = useState(false);

  const resetStick = () => {
    stickPointerIdRef.current = null;
    inputRef.current.moveX = 0;
    inputRef.current.moveZ = 0;
    setStickActive(false);
    setDynamicOrigin(null);
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  useEffect(() => {
    if (!visible) {
      resetStick();
      jumpPointerIdRef.current = null;
      inputRef.current.jump = false;
    }
    return () => {
      inputRef.current.moveX = 0;
      inputRef.current.moveZ = 0;
      inputRef.current.jump = false;
    };
  }, [visible, inputRef]);

  if (!visible) return null;

  const updateStickDelta = (clientX: number, clientY: number) => {
    let dx = clientX - originRef.current.x;
    let dy = clientY - originRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > STICK_RADIUS) {
      dx = (dx / dist) * STICK_RADIUS;
      dy = (dy / dist) * STICK_RADIUS;
    }
    inputRef.current.moveX = dx / STICK_RADIUS;
    inputRef.current.moveZ = dy / STICK_RADIUS;

    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    }
  };

  const handleZonePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickPointerIdRef.current !== null) return;
    stickPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setStickActive(true);

    if (joystickMode === 'dynamic') {
      const rect = e.currentTarget.getBoundingClientRect();
      originRef.current = { x: e.clientX, y: e.clientY };
      setDynamicOrigin({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      inputRef.current.moveX = 0;
      inputRef.current.moveZ = 0;
    } else if (fixedPadRef.current) {
      const rect = fixedPadRef.current.getBoundingClientRect();
      originRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      updateStickDelta(e.clientX, e.clientY);
    }
  };

  const handleZonePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickPointerIdRef.current === e.pointerId) {
      updateStickDelta(e.clientX, e.clientY);
    }
  };

  const handleZonePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickPointerIdRef.current === e.pointerId) {
      resetStick();
    }
  };

  const stickZone = (
    <div
      onPointerDown={handleZonePointerDown}
      onPointerMove={handleZonePointerMove}
      onPointerUp={handleZonePointerEnd}
      onPointerCancel={handleZonePointerEnd}
      className={`pointer-events-auto relative h-[180px] w-[180px] sm:h-[200px] sm:w-[200px] touch-none select-none flex ${
        leftHanded ? 'items-end justify-end' : 'items-end justify-start'
      }`}
      role="slider"
      aria-label="Movement thumbstick"
      aria-valuetext={stickActive ? 'Moving' : 'Idle'}
    >
      {/* Dynamic floating anchor OR Fixed resting thumbstick */}
      {joystickMode === 'dynamic' && dynamicOrigin ? (
        <div
          style={{
            left: `${dynamicOrigin.x}px`,
            top: `${dynamicOrigin.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#FFE100]/70 bg-[#0B1018]/82 shadow-xl"
        >
          <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-slate-500/50" />
          <div
            ref={knobRef}
            className="pointer-events-none h-12 w-12 rounded-full border-2 border-[#FFE100] bg-[#FFE100]/35 shadow-md"
          />
        </div>
      ) : (
        <div
          ref={fixedPadRef}
          className={`pointer-events-none relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-2 transition-opacity duration-150 ${
            stickActive
              ? 'border-[#FFE100]/80 bg-[#0B1018]/86 opacity-100'
              : 'border-slate-500/70 bg-[#0B1018]/72 opacity-85'
          } shadow-lg`}
        >
          <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-slate-600/50" />
          <div className="pointer-events-none absolute inset-x-4 top-1/2 h-px bg-slate-600/35" />
          <div className="pointer-events-none absolute inset-y-4 left-1/2 w-px bg-slate-600/35" />
          <div
            ref={joystickMode === 'fixed' ? knobRef : undefined}
            className="pointer-events-none h-12 w-12 sm:h-14 sm:w-14 rounded-full border-2 border-[#FFE100]/85 bg-[#FFE100]/30 shadow-md"
          />
        </div>
      )}
    </div>
  );

  const actionCluster = (
    <div
      className={`pointer-events-none flex flex-col gap-3 pb-1 ${
        leftHanded ? 'items-start' : 'items-end'
      }`}
    >
      <button
        type="button"
        onPointerDown={(e) => {
          e.stopPropagation();
          hapticTap();
          inputRef.current.recenterCamera = true;
        }}
        onPointerUp={(e) => e.stopPropagation()}
        onPointerCancel={(e) => e.stopPropagation()}
        aria-label="Recenter camera behind technician"
        title="Recenter camera"
        className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-500/85 bg-[#0B1018]/88 text-slate-100 active:scale-95 active:bg-slate-800 shadow-lg touch-none select-none cursor-pointer"
      >
        <CameraResetIcon className="w-5 h-5" />
      </button>

      <button
        type="button"
        onPointerDown={(e) => {
          e.stopPropagation();
          jumpPointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          inputRef.current.jump = true;
          hapticTap();
        }}
        onPointerMove={(e) => e.stopPropagation()}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (jumpPointerIdRef.current === e.pointerId) {
            jumpPointerIdRef.current = null;
            inputRef.current.jump = false;
          }
        }}
        onPointerCancel={(e) => {
          e.stopPropagation();
          if (jumpPointerIdRef.current === e.pointerId) {
            jumpPointerIdRef.current = null;
            inputRef.current.jump = false;
          }
        }}
        className="pointer-events-auto flex h-[78px] w-[78px] items-center justify-center rounded-full border-2 border-[#FFE100] bg-[#0B1018]/90 font-display text-sm font-bold tracking-wide text-[#FFE100] active:scale-95 active:bg-[#FFE100]/20 shadow-xl touch-none select-none cursor-pointer"
      >
        JUMP
      </button>
    </div>
  );

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between safe-x safe-bottom pb-4 px-4 sm:px-6"
      aria-label="Android touch game controls"
    >
      {leftHanded ? (
        <>
          {actionCluster}
          {stickZone}
        </>
      ) : (
        <>
          {stickZone}
          {actionCluster}
        </>
      )}
    </div>
  );
};
