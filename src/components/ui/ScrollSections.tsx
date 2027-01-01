import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Compass, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { INTERIOR_HOTSPOTS, getWrapById } from '../../data/services';
import { sceneMotion, useExperienceStore } from '../../store/experienceStore';
import { WrapConfigurator } from './WrapConfigurator';

/**
 * Editorial scroll-driven overlay chapters pinned cleanly to the bottom viewport corners.
 * Only the active chapter's HUD is mounted at any moment so inactive layers can NEVER
 * collide visually or intercept clicks over interactive controls.
 */
export function ScrollSections() {
  const activeSection = useExperienceStore((s) => s.activeSection);
  const washSubPhase = useExperienceStore((s) => s.washSubPhase);
  const polishSubPhase = useExperienceStore((s) => s.polishSubPhase);
  const glossInspectLevel = useExperienceStore((s) => s.glossInspectLevel);
  const glossInspectUserActive = useExperienceStore((s) => s.glossInspectUserActive);
  const setGlossInspectLevel = useExperienceStore((s) => s.setGlossInspectLevel);
  const resetGlossInspectOverride = useExperienceStore((s) => s.resetGlossInspectOverride);
  const activeHotspotId = useExperienceStore((s) => s.activeHotspotId);
  const setActiveHotspotId = useExperienceStore((s) => s.setActiveHotspotId);
  const freeInspectMode = useExperienceStore((s) => s.freeInspectMode);
  const setFreeInspectMode = useExperienceStore((s) => s.setFreeInspectMode);
  const setBookingOpen = useExperienceStore((s) => s.setBookingOpen);
  const selectedWrapId = useExperienceStore((s) => s.selectedWrapId);
  const hasUserSelectedWrap = useExperienceStore((s) => s.hasUserSelectedWrap);

  const [washPct, setWashPct] = useState(0);
  const [livePolishPct, setLivePolishPct] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setWashPct(Math.round(sceneMotion.washProgress * 100));
      setLivePolishPct(Math.round(sceneMotion.polishProgress * 100));
    }, 90);
    return () => window.clearInterval(id);
  }, []);

  const displayedGlossPct = glossInspectUserActive
    ? Math.round(glossInspectLevel * 100)
    : livePolishPct;

  const activeHotspot = INTERIOR_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null;
  const chosenWrap = getWrapById(selectedWrapId);

  return (
    <>
      {/* Scrollable empty narrative track driving GSAP ScrollTrigger (0% -> 100%) */}
      <main
        id="vanta-scroll-track"
        aria-label="Atelier Vanta 3D Detailing Journey"
        className="relative z-10 pointer-events-none"
      >
        <section id="section-wash" className="h-[165vh]" aria-label="Handwäsche und Dekontamination" />
        <section id="section-polish" className="h-[165vh]" aria-label="Lackaufbereitung Politur und Wachsen" />
        <section id="section-wrap" className="h-[165vh]" aria-label="Vollfolierung und PPF" />
        <section id="section-interior" className="h-[165vh]" aria-label="Innenraumreinigung und Pflege" />
        <section id="section-finale" className="h-[135vh]" aria-label="Übergabe und Terminbuchung" />
      </main>

      {/* Subtle Bottom Obsidian Scrim keeping corner typography crisp without dimming the Porsche */}
      {!freeInspectMode && (
        <div className="fixed inset-x-0 bottom-0 h-56 z-15 pointer-events-none bg-gradient-to-t from-[#050505]/90 via-[#050505]/38 to-transparent" />
      )}

      {/* Active Corner-Pinned Editorial Stage Overlay (strictly 1 active DOM tree at a time) */}
      {!freeInspectMode && (
        <div className="fixed inset-x-0 bottom-0 z-20 pointer-events-none px-5 sm:px-8 lg:px-12 pb-6 sm:pb-8">
          {/* ============================================================== */}
          {/* SECTION 1: HERO & DEEP HAND WASH (HANDWÄSCHE & DEKONTAMINATION) */}
          {/* ============================================================== */}
          {activeSection === 0 && (
            <div
              key="stage-0"
              className="animate-stage-reveal flex flex-col md:flex-row md:items-end justify-between gap-5"
            >
              <div className="max-w-lg">
                <div className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E59A38] mb-2 flex items-center gap-2.5">
                  <span>01 // HANDWÄSCHE &amp; DEKONTAMINATION</span>
                  <span className="h-[1px] w-8 bg-[#E59A38]/50 inline-block" />
                </div>

                <h1 className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.88] text-[clamp(2.2rem,5.2vw,4.6rem)] text-[#F2EFE9]">
                  {washSubPhase === 0 ? (
                    <>
                      BRING IT
                      <br />
                      <span className="text-[#8A8782]">DIRTY.</span>
                    </>
                  ) : (
                    <>
                      STRIPPED
                      <br />
                      <span className="text-[#E59A38]">SPOTLESS.</span>
                    </>
                  )}
                </h1>

                <p className="mt-2.5 max-w-md font-sans text-xs sm:text-[13px] text-[#8A8782] leading-relaxed">
                  De-ionized snow-foam pre-soak, iron fallout decontamination, and zero-contact
                  surface prep under calibrated overhead light bars.
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2.5">
                <div className="text-left md:text-right">
                  <div className="font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.9] text-[clamp(1.45rem,2.9vw,2.45rem)] text-[#F2EFE9]">
                    {washPct >= 92 ? (
                      <>
                        DECON
                        <br />
                        <span className="text-[#E59A38]">COMPLETE.</span>
                      </>
                    ) : (
                      <>
                        SCROLL TO
                        <br />
                        <span className="text-[#E59A38]">WASH IT.</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="glass-panel rounded-[2px] px-3.5 py-2 flex items-center gap-3.5">
                  <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#8A8782]">
                    DECON SWEEP
                  </div>
                  <div className="w-24 h-[2px] bg-[#F2EFE9]/12 overflow-hidden">
                    <div
                      className="h-full bg-[#E59A38] transition-all duration-100"
                      style={{ width: `${washPct}%` }}
                    />
                  </div>
                  <div className="font-mono text-[11px] text-[#F2EFE9] tabular-nums w-9 text-right">
                    {String(washPct).padStart(2, '0')}%
                  </div>
                  <ArrowDown className="w-3.5 h-3.5 text-[#E59A38] animate-bounce" />
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 2: POLISHING & WAXING (LACKAUFBEREITUNG, POLITUR & WACHS) */}
          {/* ============================================================== */}
          {activeSection === 1 && (
            <div
              key="stage-1"
              className="animate-stage-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-5"
            >
              <div className="space-y-3.5 max-w-md">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E59A38] mb-1.5">
                    02 // LACKAUFBEREITUNG · POLITUR &amp; WACHSEN
                  </div>
                  <h2 className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.88] text-[clamp(2.0rem,4.5vw,3.9rem)] text-[#F2EFE9] drop-shadow-[0_4px_24px_rgba(5,5,5,0.9)]">
                    {polishSubPhase === 0 && displayedGlossPct < 55 ? (
                      <>
                        LOOK
                        <br />
                        <span className="text-[#8A8782]">CLOSER.</span>
                      </>
                    ) : (
                      <>
                        SWIRLS OUT.
                        <br />
                        <span className="text-[#E59A38]">GLASS ON.</span>
                      </>
                    )}
                  </h2>
                </div>

                {/* Interactive Gloss / Wax Layer Slider Module */}
                <div className="glass-panel-strong rounded-[2px] p-4 pointer-events-auto">
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#F2EFE9]">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#E59A38]" />
                      <span>INSPECT GLOSS / WAX LAYER</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#E59A38] tabular-nums">
                      {displayedGlossPct}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={displayedGlossPct}
                    onChange={(e) => setGlossInspectLevel(Number(e.target.value) / 100, true)}
                    aria-label="Inspect Gloss and Wax Layer"
                    className="vanta-slider w-full"
                  />

                  <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.16em] uppercase">
                    <button
                      type="button"
                      onClick={() => setGlossInspectLevel(0.02, true)}
                      className={`px-2.5 py-1.5 rounded-[1px] border transition-colors ${
                        displayedGlossPct < 20
                          ? 'border-[#E59A38] text-[#F2EFE9] bg-[#E59A38]/15'
                          : 'border-[#F2EFE9]/12 text-[#8A8782] hover:text-[#F2EFE9]'
                      }`}
                    >
                      RAW SWIRLS
                    </button>
                    <button
                      type="button"
                      onClick={() => setGlossInspectLevel(1.0, true)}
                      className={`px-2.5 py-1.5 rounded-[1px] border transition-colors ${
                        displayedGlossPct > 85
                          ? 'border-[#E59A38] text-[#F2EFE9] bg-[#E59A38]/15'
                          : 'border-[#F2EFE9]/12 text-[#8A8782] hover:text-[#F2EFE9]'
                      }`}
                    >
                      LIQUID WAX SEAL
                    </button>
                    {glossInspectUserActive && (
                      <button
                        type="button"
                        onClick={resetGlossInspectOverride}
                        className="px-2 py-1.5 text-[#8A8782] hover:text-[#E59A38] flex items-center gap-1"
                        title="Re-sync with scroll"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>AUTO</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="hidden md:flex flex-col items-end gap-2 text-right">
                <div className="glass-panel rounded-[2px] px-4 py-3 font-mono text-[10px] tracking-[0.16em] uppercase space-y-1.5">
                  <div className="flex items-center justify-end gap-4">
                    <span className="text-[#8A8782]">CLEARCOAT DEPTH</span>
                    <span className="text-[#F2EFE9] tabular-nums">
                      {(0.08 + (displayedGlossPct / 100) * 0.92).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-4">
                    <span className="text-[#8A8782]">OPTICAL HAZE</span>
                    <span className="text-[#E59A38] tabular-nums">
                      {(0.42 - (displayedGlossPct / 100) * 0.39).toFixed(3)} RA
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-4">
                    <span className="text-[#8A8782]">PROTECTION</span>
                    <span className="text-[#F2EFE9]">CARNAUBA + SiO2</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 3: CAR WRAPPING / FOLIERUNG (VOLLFOLIERUNG & PPF)       */}
          {/* ============================================================== */}
          {activeSection === 2 && (
            <div
              key="stage-2"
              className="animate-stage-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-5"
            >
              <div className="max-w-md">
                <div className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E59A38] mb-1.5">
                  03 // VOLLFOLIERUNG &amp; SELF-HEALING PPF
                </div>
                <h2 className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.88] text-[clamp(2.0rem,4.5vw,3.9rem)] text-[#F2EFE9]">
                  SECOND SKIN.
                  <br />
                  <span className="text-[#E59A38]">ZERO SEAMS.</span>
                </h2>
                <p className="mt-2.5 max-w-sm font-sans text-xs sm:text-[13px] text-[#8A8782] leading-relaxed">
                  Switch architectural satin, liquid lacquer cast, and self-healing stealth PPF
                  finishes live on the 3D bodywork.
                </p>
              </div>

              <WrapConfigurator />
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 4: INTERIOR DETAILING (INNENRAUMREINIGUNG & PFLEGE)     */}
          {/* ============================================================== */}
          {activeSection === 3 && (
            <div
              key="stage-3"
              className="animate-stage-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-5"
            >
              <div className="max-w-sm">
                <div className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E59A38] mb-1.5">
                  04 // INNENRAUMREINIGUNG &amp; PFLEGE
                </div>
                <h2 className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.88] text-[clamp(1.85rem,3.9vw,3.3rem)] text-[#F2EFE9] drop-shadow-[0_4px_20px_rgba(5,5,5,0.95)]">
                  STEP INSIDE.
                  <br />
                  <span className="text-[#E59A38]">EVERY STITCH.</span>
                </h2>
                <p className="mt-2 font-sans text-xs text-[#F2EFE9]/70 leading-relaxed">
                  Click any amber cabin node or select a cockpit zone to inspect dry-vapor steam,
                  matte leather nourishment, and ozone care.
                </p>
              </div>

              {/* Interior Hotspot Detail / Quick Focus Card */}
              <div className="glass-panel-strong rounded-[2px] p-4 w-full max-w-[380px] pointer-events-auto">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#E59A38]">
                    {activeHotspot ? activeHotspot.code : 'COCKPIT ZONES'}
                  </span>
                  {activeHotspot && (
                    <button
                      type="button"
                      onClick={() => setActiveHotspotId(null)}
                      className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#8A8782] hover:text-[#F2EFE9]"
                    >
                      WIDE CABIN VIEW
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {INTERIOR_HOTSPOTS.map((spot) => {
                    const selected = activeHotspotId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() => setActiveHotspotId(selected ? null : spot.id)}
                        className={`px-2 py-2 rounded-[2px] border text-left transition-all ${
                          selected
                            ? 'border-[#E59A38] bg-[#E59A38]/14 text-[#F2EFE9]'
                            : 'border-[#F2EFE9]/10 bg-[#0C0C0D]/60 text-[#8A8782] hover:text-[#F2EFE9] hover:border-[#F2EFE9]/25'
                        }`}
                      >
                        <div className="font-mono text-[8px] text-[#E59A38]">{spot.code}</div>
                        <div className="font-sans text-[11px] font-medium truncate mt-0.5">
                          {spot.title.split(' ')[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeHotspot ? (
                  <div className="space-y-1.5 border-t border-[#F2EFE9]/10 pt-2.5">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#F2EFE9]">
                      {activeHotspot.title}
                    </h3>
                    <p className="font-mono text-[9px] text-[#E59A38]/90 uppercase tracking-wider">
                      {activeHotspot.subtitle}
                    </p>
                    <p className="font-sans text-xs text-[#8A8782] leading-relaxed">
                      {activeHotspot.description}
                    </p>
                    <div className="pt-1 font-mono text-[9px] tracking-[0.18em] uppercase text-[#F2EFE9]/75">
                      {activeHotspot.metrics}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-[#F2EFE9]/10 pt-2.5 font-sans text-xs text-[#8A8782] leading-relaxed">
                    Select any cockpit zone above or click a pulsing amber marker inside the cabin
                    to glide directly onto that surface.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* SECTION 5: THE JAW DROP FINALE + 360° FREE INSPECT + BOOKING    */}
          {/* ============================================================== */}
          {activeSection === 4 && (
            <div
              key="stage-4"
              className="animate-stage-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-5"
            >
              <div className="max-w-lg">
                <div className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#E59A38] mb-2 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>05 // DELIVERY BAY · GOLDEN HOUR HANDOVER</span>
                </div>
                <h2 className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[0.87] text-[clamp(2.2rem,5.2vw,4.6rem)] text-[#F2EFE9]">
                  KEYS BACK.
                  <br />
                  <span className="text-[#E59A38]">JAW DROPS.</span>
                </h2>
                <p className="mt-2.5 max-w-md font-sans text-xs sm:text-[13px] text-[#F2EFE9]/75 leading-relaxed">
                  Every panel corrected, sealed, and verified under 5000K + golden-hour optics.{' '}
                  {hasUserSelectedWrap && (
                    <span className="text-[#E59A38]">
                      Configured in {chosenWrap.name} — ready to reserve.
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setFreeInspectMode(true)}
                  className="glass-panel-strong hover:border-[#E59A38]/60 px-5 py-3.5 rounded-[2px] font-mono text-[11px] tracking-[0.18em] uppercase text-[#F2EFE9] flex items-center justify-center gap-2.5 transition-all"
                >
                  <Compass className="w-4 h-4 text-[#E59A38]" />
                  <span>360° FREE INSPECT</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBookingOpen(true)}
                  className="group bg-[#E59A38] hover:bg-[#f1ab4c] text-[#050505] px-6 py-3.5 rounded-[2px] font-mono text-[11px] font-semibold tracking-[0.2em] uppercase flex items-center justify-center gap-2.5 shadow-[0_0_40px_rgba(229,154,56,0.35)] transition-all"
                >
                  <span>BOOK YOUR DETAIL</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Helper Pill during 360° Free Inspect */}
      {freeInspectMode && (
        <div className="fixed bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <div className="glass-panel-strong rounded-[2px] px-5 py-3 flex items-center gap-5 border border-[#E59A38]/40">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#F2EFE9] flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#E59A38]" />
              DRAG TO ORBIT · SCROLL TO ZOOM
            </span>
            <button
              type="button"
              onClick={() => setFreeInspectMode(false)}
              className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#E59A38] hover:text-[#F2EFE9] transition-colors border-l border-[#F2EFE9]/15 pl-4"
            >
              RETURN TO STORY
            </button>
          </div>
        </div>
      )}
    </>
  );
}
