import { useEffect, useState } from 'react';
import { CHAPTERS, getWrapById } from '../../data/services';
import { sceneMotion, useExperienceStore } from '../../store/experienceStore';

/**
 * Minimal architectural floating HUD:
 * - Top-left: Brand wordmark + bay telemetry status
 * - Top-center: Quick-jump stage markers (01..05)
 * - Top-right: Razor-thin primary booking CTA
 * - Right rail: Subtle live 3D camera & surface telemetry readout (hidden on mobile & 360° mode)
 */
export function NavigationHUD() {
  const activeSection = useExperienceStore((s) => s.activeSection);
  const selectedWrapId = useExperienceStore((s) => s.selectedWrapId);
  const freeInspectMode = useExperienceStore((s) => s.freeInspectMode);
  const setFreeInspectMode = useExperienceStore((s) => s.setFreeInspectMode);
  const setBookingOpen = useExperienceStore((s) => s.setBookingOpen);
  const scrollToProgress = useExperienceStore((s) => s.scrollToProgress);

  const [telemetry, setTelemetry] = useState({
    scrollPct: 0,
    camStr: '-3.1 / 1.0 / 3.7',
    fov: 35,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setTelemetry({
        scrollPct: Math.round(sceneMotion.scrollProgress * 100),
        camStr: `${sceneMotion.camX.toFixed(1)} / ${sceneMotion.camY.toFixed(1)} / ${sceneMotion.camZ.toFixed(1)}`,
        fov: Math.round(sceneMotion.camFov),
      });
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  const currentWrap = getWrapById(selectedWrapId);
  const currentChapter = CHAPTERS[activeSection] ?? CHAPTERS[0];

  const handleJump = (ratio: number) => {
    if (freeInspectMode) setFreeInspectMode(false);
    scrollToProgress?.(ratio);
  };

  return (
    <>
      {/* Top Minimal Architectural Header */}
      <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none px-5 sm:px-8 lg:px-10 pt-5 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleJump(0)}
            className="pointer-events-auto group flex items-center gap-3 text-left"
          >
            <div className="flex flex-col">
              <span className="font-display text-sm sm:text-base font-extrabold tracking-[0.22em] text-[#F2EFE9] group-hover:text-[#E59A38] transition-colors">
                ATELIER VANTA
              </span>
              <span className="font-mono text-[9px] tracking-[0.24em] uppercase text-[#8A8782] flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E59A38]" />
                SURFACE ARCHITECTURE · BAY 01
              </span>
            </div>
          </button>

          {/* Center Chapter Jump Rail (Visible from 768px+ laptops/tablets upward) */}
          {!freeInspectMode && (
            <nav
              aria-label="Detailing Journey Stages"
              className="hidden md:flex items-center gap-0.5 lg:gap-1 glass-panel px-1.5 lg:px-2 py-1.5 rounded-[2px] pointer-events-auto"
            >
              {CHAPTERS.map((ch) => {
                const isActive = ch.index === activeSection;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleJump(ch.scrollTargetRatio)}
                    className={`px-2 lg:px-3 py-1 rounded-[1px] font-mono text-[9px] lg:text-[10px] tracking-[0.14em] uppercase transition-all duration-300 flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#E59A38]/15 text-[#F2EFE9] border border-[#E59A38]/45'
                        : 'text-[#8A8782] hover:text-[#F2EFE9] border border-transparent'
                    }`}
                  >
                    <span className={isActive ? 'text-[#E59A38]' : 'text-[#8A8782]/60'}>
                      {ch.code}
                    </span>
                    <span className="hidden lg:inline">{ch.labelDe}</span>
                    <span className="lg:hidden">{ch.shortLabel}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Top-Right CTA */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            {freeInspectMode && (
              <button
                type="button"
                onClick={() => setFreeInspectMode(false)}
                className="glass-panel px-3.5 py-2.5 rounded-[2px] font-mono text-[10px] tracking-[0.2em] uppercase text-[#F2EFE9] border border-[#E59A38]/50 hover:bg-[#E59A38]/15 transition-colors"
              >
                EXIT 360°
              </button>
            )}
            <button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="group relative overflow-hidden bg-[#141416]/80 backdrop-blur-md border border-[#E59A38]/60 hover:border-[#E59A38] px-4 sm:px-5 py-2.5 rounded-[2px] transition-all duration-300 hover:shadow-[0_0_28px_rgba(229,154,56,0.28)]"
            >
              <span className="relative z-10 font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-[#F2EFE9] flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#E59A38] inline-block" />
                <span>TERMIN ANFRAGEN</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Subtle Vertical Progress & Live Camera Telemetry Rail (Desktop only, non-blocking) */}
      {!freeInspectMode && (
        <aside className="hidden xl:flex fixed right-7 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex-col items-end gap-4">
          <div className="font-mono text-[9px] tracking-[0.22em] uppercase text-[#8A8782] text-right space-y-1">
            <div className="text-[#E59A38]">
              STAGE {currentChapter.code} / 05
            </div>
            <div className="text-[#F2EFE9]/85">{currentChapter.labelEn}</div>
          </div>

          {/* Hairline Vertical Scroll Meter */}
          <div className="relative w-[2px] h-32 bg-[#F2EFE9]/10">
            <div
              className="absolute top-0 left-0 w-full bg-gradient-to-b from-[#9A6324] to-[#E59A38] transition-all duration-150"
              style={{ height: `${Math.max(6, telemetry.scrollPct)}%` }}
            />
          </div>

          {/* Micro Camera & Coat Telemetry */}
          <div className="font-mono text-[9px] tracking-[0.16em] uppercase text-[#8A8782]/80 text-right space-y-1 tabular-nums">
            <div>CAM {telemetry.camStr}</div>
            <div>LENS {telemetry.fov}MM</div>
            <div className="text-[#F2EFE9]/70 max-w-[140px] truncate">{currentWrap.name}</div>
          </div>
        </aside>
      )}
    </>
  );
}
