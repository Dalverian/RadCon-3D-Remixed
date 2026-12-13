import React from 'react';
import type { RadarBlip } from '../types';

interface RadarOverlayProps {
  visible: boolean;
  blips: RadarBlip[];
  nearestRamDist: number | null;
}

export const RadarOverlay: React.FC<RadarOverlayProps> = ({
  visible,
  blips,
  nearestRamDist,
}) => {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none flex flex-col items-center gap-1 select-none"
      aria-label="RAM and radiation proximity scanner"
    >
      <div className="relative h-[86px] w-[86px] sm:h-[96px] sm:w-[96px] rounded-full border border-slate-700/90 bg-[#0B1018]/90 shadow-lg overflow-hidden">
        <svg viewBox="-50 -50 100 100" className="h-full w-full" aria-hidden="true">
          {/* Range rings */}
          <circle cx="0" cy="0" r="46" fill="none" stroke="rgba(148, 163, 184, 0.16)" strokeWidth="1" />
          <circle cx="0" cy="0" r="26" fill="none" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="1" />
          {/* Forward camera field-of-view cone */}
          <path d="M 0 0 L -26 -42 A 49 49 0 0 1 26 -42 Z" fill="rgba(255, 225, 0, 0.08)" />
          {/* Crosshairs */}
          <line x1="-46" y1="0" x2="46" y2="0" stroke="rgba(148, 163, 184, 0.12)" strokeWidth="0.8" />
          <line x1="0" y1="-46" x2="0" y2="46" stroke="rgba(148, 163, 184, 0.12)" strokeWidth="0.8" />

          {/* Hazard and RAM blips */}
          {blips.map((blip, idx) => {
            const cx = blip.rx * 43;
            const cy = blip.ry * 43;
            if (blip.kind === 'ram') {
              return (
                <g key={`ram-${idx}`} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                  <polygon
                    points="0,-4.4 4.4,0 0,4.4 -4.4,0"
                    fill="#FFE100"
                    stroke="#DC2626"
                    strokeWidth="1.2"
                    opacity={blip.clamped ? 0.8 : 1}
                  />
                </g>
              );
            }
            if (blip.kind === 'alpha') {
              return (
                <circle
                  key={`a-${idx}`}
                  cx={cx}
                  cy={cy}
                  r="3.2"
                  fill="#FB7185"
                />
              );
            }
            if (blip.kind === 'fast_neutron') {
              return (
                <circle
                  key={`fn-${idx}`}
                  cx={cx}
                  cy={cy}
                  r="2.8"
                  fill="#F59E0B"
                />
              );
            }
            return (
              <circle
                key={`h-${idx}`}
                cx={cx}
                cy={cy}
                r="1.9"
                fill="#94A3B8"
                opacity="0.7"
              />
            );
          })}

          {/* Technician center chevron */}
          <polygon points="0,-5 4,4 0,2 -4,4" fill="#F8FAFC" />
        </svg>
      </div>

      {nearestRamDist !== null && (
        <div className="rounded-md border border-slate-700/80 bg-[#0B1018]/90 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-[#FFE100] whitespace-nowrap">
          RAM {nearestRamDist.toFixed(0)}m
        </div>
      )}
    </div>
  );
};
