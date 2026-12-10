import React from 'react';
import { COVER_THEMES } from '../data/defaults';
import { PlannerState } from '../types/planner';

interface HomeViewProps {
  state: PlannerState;
}

export const HomeView: React.FC<HomeViewProps> = ({ state }) => {
  const activeCoverKey = state.settings.coverTheme || 'forest';
  const coverTheme = COVER_THEMES[activeCoverKey];

  return (
    <div className="flex items-center justify-center py-1 sm:py-4">
      {/* Pure Physical Hardcover Agenda Cover */}
      <div
        style={{
          backgroundColor: coverTheme.coverBg,
          borderColor: coverTheme.coverBorder,
        }}
        className="w-full max-w-xl mx-auto rounded-2xl border-2 shadow-xl relative overflow-hidden min-h-[440px] sm:min-h-[560px] flex"
      >
        {/* Bookcloth Spine Hinge Crease on Left */}
        <div
          aria-hidden="true"
          className="w-5 sm:w-7 shrink-0 border-r border-black/25 bg-gradient-to-r from-black/20 via-white/5 to-black/15"
        />

        {/* Subtle Woven Linen Sheen Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.18) 1px, transparent 0)',
            backgroundSize: '6px 6px',
          }}
        />

        {/* Bookmark Ribbon Peeking from Bottom */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: coverTheme.ribbon }}
          className="absolute bottom-0 right-10 sm:right-14 w-6 h-12 rounded-t-xs shadow-md opacity-95"
        />

        {/* Cover Face Content */}
        <div className="flex-1 p-4 sm:p-8 flex flex-col">
          {/* Stitched Foil Inner Frame */}
          <div
            style={{ borderColor: `${coverTheme.foil}55` }}
            className="flex-1 rounded-xl border border-dashed p-5 sm:p-10 flex flex-col items-center justify-between text-center gap-8"
          >
            {/* Top Foil Year Stamp */}
            <div className="space-y-2 pt-2">
              <p
                style={{ color: coverTheme.foil }}
                className="text-xs sm:text-sm font-mono tracking-[0.28em]"
              >
                2026 — 2027
              </p>
              <div
                style={{ backgroundColor: `${coverTheme.foil}40` }}
                className="w-12 h-px mx-auto"
              />
            </div>

            {/* Center Embossed Title & Brass Nameplate */}
            <div className="w-full max-w-sm space-y-6">
              <div className="space-y-2.5">
                <h1
                  style={{ color: coverTheme.foil }}
                  className="text-3xl sm:text-5xl font-bold tracking-tight font-display leading-tight text-balance"
                >
                  {state.settings.plannerTitle}
                </h1>
                <p className="text-xs sm:text-sm text-white/75 tracking-wide">
                  16 Aylık Tarihli Takvim · 70 Tarihsiz Hafta
                </p>
              </div>

              {/* Cream Brass-Framed Owner Nameplate */}
              <div className="bg-[#FCFBF7] text-[#1E1C19] rounded-xl px-5 py-4 sm:py-5 border-2 border-[#DFC793] shadow-md">
                <p className="text-xl sm:text-2xl font-bold font-display text-[#1E1C19] break-words leading-snug">
                  {state.settings.ownerName}
                </p>
              </div>
            </div>

            {/* Subtle Bottom Foil Emblem */}
            <div className="pb-2 space-y-1.5">
              <div
                style={{ borderColor: `${coverTheme.foil}45` }}
                className="w-8 h-8 mx-auto rounded-full border flex items-center justify-center"
              >
                <span
                  style={{ backgroundColor: coverTheme.foil }}
                  className="w-2 h-2 rounded-full opacity-80"
                />
              </div>
              <p
                style={{ color: `${coverTheme.foil}B5` }}
                className="text-[11px] font-mono tracking-[0.22em]"
              >
                KİŞİSEL AJANDA
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
